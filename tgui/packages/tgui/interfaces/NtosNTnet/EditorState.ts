import type { SiteBlock } from './BlockData';
import { rebaseFormat } from './RichText';

export type EditorBlock = SiteBlock & {
  editorId: number;
  collapsed: boolean;
};

export type EditorState = {
  blocks: EditorBlock[];
  nextId: number;
};

export function createEditorState(blocks: SiteBlock[]): EditorState {
  return {
    blocks: blocks.map((block, editorId) => ({
      ...block,
      editorId,
      collapsed: false,
    })),
    nextId: blocks.length,
  };
}

export function serializeBlocks(state: EditorState): SiteBlock[] {
  return state.blocks.map((block) => {
    const { type, text, align, listStyle, header, variant, author, spacing, infoTitle, format } = block;
    return {
      type,
      text,
      ...(align === undefined ? {} : { align }),
      ...(listStyle === undefined ? {} : { listStyle }),
      ...(header === undefined ? {} : { header }),
      ...(variant === undefined ? {} : { variant }),
      ...(author === undefined ? {} : { author }),
      ...(spacing === undefined ? {} : { spacing }),
      ...(infoTitle === undefined ? {} : { infoTitle }),
      ...(format === undefined ? {} : { format }),
    };
  });
}

export function editBlock(
  state: EditorState,
  id: number,
  changes: Partial<Omit<EditorBlock, 'type' | 'editorId'>>,
): EditorState {
  return {
    ...state,
    blocks: state.blocks.map((block) =>
      block.editorId === id ? {
        ...block,
        ...(changes.text !== undefined && !Object.hasOwn(changes, 'format')
          ? { format: rebaseFormat(block.text, changes.text, block.format) }
          : {}),
        ...changes,
      } : block,
    ),
  };
}

export function collapseAll(state: EditorState, collapsed: boolean): EditorState {
  return {
    ...state,
    blocks: state.blocks.map((block) => ({ ...block, collapsed })),
  };
}

export function insertBlock(
  state: EditorState,
  block: SiteBlock,
  afterId: number | null,
): EditorState {
  if (state.blocks.length >= 40) {
    return state;
  }
  const index = afterId === null
    ? -1
    : state.blocks.findIndex((item) => item.editorId === afterId);
  if (afterId !== null && index < 0) {
    return state;
  }
  const blocks = [...state.blocks];
  blocks.splice(index + 1, 0, {
    ...block,
    editorId: state.nextId,
    collapsed: false,
  });
  return { blocks, nextId: state.nextId + 1 };
}

export function duplicateBlock(state: EditorState, id: number): EditorState {
  const block = state.blocks.find((item) => item.editorId === id);
  return block ? insertBlock(state, block, id) : state;
}

export function removeBlock(state: EditorState, id: number): EditorState {
  return {
    ...state,
    blocks: state.blocks.filter((block) => block.editorId !== id),
  };
}

export function moveBlock(state: EditorState, id: number, direction: -1 | 1): EditorState {
  const index = state.blocks.findIndex((block) => block.editorId === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= state.blocks.length) {
    return state;
  }
  const blocks = [...state.blocks];
  [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
  return { ...state, blocks };
}
