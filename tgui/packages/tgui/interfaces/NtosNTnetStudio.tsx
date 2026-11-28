import { useState } from 'react';
import {
  Box,
  Button,
  Dropdown,
  Icon,
  Input,
  NoticeBox,
  Section,
  Stack,
} from 'tgui-core/components';
import type { BooleanLike } from 'tgui-core/react';

import { useBackend } from '../backend';
import { NtosWindow } from '../layouts';
import {
  collapseAll,
  createEditorState,
  duplicateBlock,
  type EditorBlock,
  editBlock,
  insertBlock,
  moveBlock,
  removeBlock,
  serializeBlocks,
} from './NtosNTnet/EditorState';
import {
  alignmentLabels,
  blockLabels,
  blockLength,
  type BlockType,
  canAlign,
  infoLabels,
  newBlock,
  priceRows,
  type SiteBlock,
  spacingLabels,
  tableRows,
  validTable,
} from './NtosNTnet/BlockData';
import { type SiteInfo, type SitePage, SiteView } from './NtosNTnet/Shared';
import { editFormattedCell, emptyCell, encodeFormattedGrid, type FormattedCell, formattedGrid, rebaseFormat, validFormat } from './NtosNTnet/RichText';
import { FormatToolbar, SelectableText, useFormatting } from './NtosNTnet/RichTextEditor';
import { RichTextView } from './NtosNTnet/RichTextView';
import { GridExportPanel, GridImportPanel, GridTransferButtons } from './NtosNTnet/GridTransferPanel';

type Data = {
  connected: BooleanLike;
  authenticated?: BooleanLike;
  feedback?: string;
  sites: SiteInfo[];
  categories: string[];
  selected?: SitePage;
};

const blockTypes = Object.keys(blockLabels) as BlockType[];
const blockIcons = {
  h1: 'heading',
  h2: 'font',
  p: 'align-left',
  list: 'list-ul',
  hr: 'minus',
  price: 'table',
  table: 'th',
  info: 'info-circle',
  quote: 'quote-left',
  spacer: 'arrows-alt-v',
} as const;

function blockSummary(block: EditorBlock) {
  if (block.type === 'hr') {
    return 'Горизонтальная линия';
  }
  if (block.type === 'list') {
    return `${block.listStyle === 'number' ? 'Нумерованный · ' : ''}Пунктов: ${block.text.split('\n').filter((line) => line.trim()).length}`;
  }
  if (block.type === 'price') {
    return `Позиций: ${priceRows(block.text).filter((row) => row.name.trim() || row.price.trim()).length}`;
  }
  if (block.type === 'table') {
    const rows = tableRows(block.text);
    return `${rows.length - 1} строк · ${rows[0].length} столбцов`;
  }
  if (block.type === 'spacer') {
    return spacingLabels[block.spacing || 'medium'];
  }
  const text = (block.type === 'info' && block.infoTitle?.trim() ? `${block.infoTitle} — ${block.text}` : block.text).replace(/\s+/g, ' ').trim();
  const chars = Array.from(text);
  return chars.length > 100 ? `${chars.slice(0, 100).join('')}…` : text || 'Пустой блок';
}

type BlockEditorProps = {
  block: SiteBlock;
  otherPageLength: number;
  onChange: (changes: Partial<Omit<SiteBlock, 'type'>>) => void;
};

function PriceEditor(props: BlockEditorProps) {
  const { block, otherPageLength, onChange } = props;
  const [transfer, setTransfer] = useState<'import' | 'export' | null>(null);
  const rows = formattedGrid(block);
  const formatting = useFormatting(block, onChange);
  const [rowKeys, setRowKeys] = useState(() => rows.map((_, i) => i));
  const [nextKey, setNextKey] = useState(rows.length);
  const update = (next: FormattedCell[][]) => {
    formatting.clear();
    onChange(encodeFormattedGrid(next));
  };
  const field = (row: number, column: number, label: string, maxLength: number) => (
    <SelectableText value={rows[row][column].text} label={label} maxLength={maxLength}
      onFocusChange={formatting.setFocused}
      onSelection={(start, end) => formatting.select(rows[row][column].start, start, end)}
      onChange={(text, caret) => update(editFormattedCell(rows, row, column, text, caret))} />
  );
  if (transfer === 'import') {
    return <GridImportPanel block={block} kind="price" otherPageLength={otherPageLength}
      onCancel={() => setTransfer(null)} onApply={(plan) => {
        const count = Math.max(1, plan.rows.length);
        setRowKeys(Array.from({ length: count }, (_, i) => nextKey + i));
        setNextKey(nextKey + count);
        formatting.clear();
        onChange(plan.changes);
        setTransfer(null);
      }} />;
  }
  if (transfer === 'export') {
    return <GridExportPanel block={block} kind="price" onCancel={() => setTransfer(null)} />;
  }
  return (
    <>
      <GridTransferButtons onImport={() => { formatting.clear(); formatting.setFocused(false); setTransfer('import'); }} onExport={() => { formatting.clear(); formatting.setFocused(false); setTransfer('export'); }} />
      <FormatToolbar block={block} formatting={formatting} />
      <Stack align="center" mb={0.5}>
        <Stack.Item grow><Box color="label">Позиция</Box></Stack.Item>
        <Stack.Item width="100px"><Box color="label">Цена</Box></Stack.Item>
        <Stack.Item><Box style={{ width: '2em' }} /></Stack.Item>
      </Stack>
      {rowKeys.map((key, index) => (
        <Stack key={key} mb={0.5} align="center">
          <Stack.Item grow minWidth="0px">{field(index, 0, 'Блюдо / товар', 100)}</Stack.Item>
          <Stack.Item width="100px">{field(index, 1, 'Цена', 40)}</Stack.Item>
          <Stack.Item>
            <Button color="transparent" icon="trash" tooltip="Удалить строку" disabled={rows.length === 1}
              onClick={() => {
                setRowKeys((keys) => keys.filter((_, i) => i !== index));
                update(rows.filter((_, i) => i !== index));
              }} />
          </Stack.Item>
        </Stack>
      ))}
      <Button icon="plus" disabled={rows.length >= 20} onClick={() => {
        setRowKeys((keys) => [...keys, nextKey]);
        setNextKey((key) => key + 1);
        update([...rows, [emptyCell(), emptyCell()]]);
      }}>Строка</Button>
    </>
  );
}

function TableEditor(props: BlockEditorProps) {
  const { block, otherPageLength, onChange } = props;
  const [transfer, setTransfer] = useState<'import' | 'export' | null>(null);
  const rows = formattedGrid(block);
  const formatting = useFormatting(block, onChange);
  const [rowKeys, setRowKeys] = useState(() => rows.map((_, i) => i));
  const [columnKeys, setColumnKeys] = useState(() => rows[0].map((_, i) => i));
  const update = (next: FormattedCell[][]) => {
    formatting.clear();
    onChange(encodeFormattedGrid(next));
  };
  const field = (row: number, column: number, label: string) => (
    <SelectableText value={rows[row][column].text} label={label} maxLength={100}
      onFocusChange={formatting.setFocused}
      onSelection={(start, end) => formatting.select(rows[row][column].start, start, end)}
      onChange={(text, caret) => update(editFormattedCell(rows, row, column, text, caret))} />
  );
  if (transfer === 'import') {
    return <GridImportPanel block={block} kind="table" otherPageLength={otherPageLength}
      onCancel={() => setTransfer(null)} onApply={(plan) => {
        const rowStart = Math.max(...rowKeys) + 1;
        const columnStart = Math.max(...columnKeys) + 1;
        setRowKeys(plan.rows.map((_, i) => rowStart + i));
        setColumnKeys(plan.rows[0].map((_, i) => columnStart + i));
        formatting.clear();
        onChange(plan.changes);
        setTransfer(null);
      }} />;
  }
  if (transfer === 'export') {
    return <GridExportPanel block={block} kind="table" onCancel={() => setTransfer(null)} />;
  }
  return (
    <>
      <GridTransferButtons onImport={() => { formatting.clear(); formatting.setFocused(false); setTransfer('import'); }} onExport={() => { formatting.clear(); formatting.setFocused(false); setTransfer('export'); }} />
      <Box mb={0.5}>
        <Button selected={block.header !== 'hide'} onClick={() => onChange({ header: 'show' })}>С заголовками</Button>
        <Button selected={block.header === 'hide'} onClick={() => onChange({ header: 'hide' })}>Без заголовков</Button>
        <Button icon="plus" disabled={rows[0].length >= 4} onClick={() => {
          setColumnKeys((keys) => [...keys, Math.max(...keys) + 1]);
          update(rows.map((row, i) => [...row, emptyCell(i === 0 ? `Столбец ${row.length + 1}` : '')]));
        }}>Столбец</Button>
      </Box>
      <FormatToolbar block={block} formatting={formatting} />
      <Box color="label" mb={0.5}>Названия столбцов{block.header === 'hide' ? ' (скрыты на сайте)' : ''}</Box>
      <Stack align="center" g={0.5} mb={0.5}>
        {rows[0].map((_, column) => (
          <Stack.Item key={columnKeys[column]} grow minWidth="0px">
            <Stack align="center" g={0.25}>
              <Stack.Item grow minWidth="0px">{field(0, column, `Столбец ${column + 1}`)}</Stack.Item>
              {rows[0].length > 2 && (
                <Stack.Item>
                  <Button icon="times" color="transparent" tooltip={`Удалить столбец ${column + 1}`} onClick={() => {
                    setColumnKeys((keys) => keys.filter((_, i) => i !== column));
                    update(rows.map((row) => row.filter((_, i) => i !== column)));
                  }} />
                </Stack.Item>
              )}
            </Stack>
          </Stack.Item>
        ))}
        <Stack.Item><Box style={{ width: '2em' }} /></Stack.Item>
      </Stack>
      {rows.slice(1).map((row, index) => {
        const rowIndex = index + 1;
        return (
          <Stack key={rowKeys[rowIndex]} align="center" g={0.5} mb={0.5}>
            {row.map((_, column) => (
              <Stack.Item key={columnKeys[column]} grow minWidth="0px">
                {field(rowIndex, column, rows[0][column].text || `Столбец ${column + 1}`)}
              </Stack.Item>
            ))}
            <Stack.Item>
              <Button icon="trash" color="transparent" tooltip={`Удалить строку ${rowIndex}`} onClick={() => {
                setRowKeys((keys) => keys.filter((_, i) => i !== rowIndex));
                update(rows.filter((_, i) => i !== rowIndex));
              }} />
            </Stack.Item>
          </Stack>
        );
      })}
      <Button icon="plus" disabled={rows.length >= 21} onClick={() => {
        setRowKeys((keys) => [...keys, Math.max(...keys) + 1]);
        update([...rows, rows[0].map(() => emptyCell())]);
      }}>Строка</Button>
      <Box color="label" mt={0.5}>{rows.length - 1}/20 строк · {rows[0].length}/4 столбца</Box>
    </>
  );
}

function TextBlockEditor(props: BlockEditorProps) {
  const { block, onChange } = props;
  const formatting = useFormatting(block, onChange);
  return (
    <>
      <FormatToolbar block={block} formatting={formatting} />
      <SelectableText multiline compact={block.type === 'h1' || block.type === 'h2'}
        onFocusChange={formatting.setFocused}
        maxLength={1500} value={block.text}
        label={block.type === 'list' ? 'Каждая строка — отдельный пункт' : blockLabels[block.type]}
        onSelection={(start, end) => formatting.select(0, start, end)}
        onChange={(text, caret) => {
          formatting.clear();
          onChange({ text, format: rebaseFormat(block.text, text, block.format, caret) });
        }} />
      {!!block.format && (
        <Box mt={0.5} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          <Box color="label">Предпросмотр форматирования</Box>
          <RichTextView text={block.text} format={block.format} />
        </Box>
      )}
    </>
  );
}

function BlockEditor(props: BlockEditorProps) {
  const { block, onChange } = props;
  if (block.type === 'hr') {
    return <div role="separator" style={{ height: '1px', backgroundColor: 'currentColor', opacity: 0.24, margin: '0.5rem 0' }} />;
  }
  if (block.type === 'price') {
    return <PriceEditor block={block} otherPageLength={props.otherPageLength} onChange={onChange} />;
  }
  if (block.type === 'table') {
    return <TableEditor block={block} otherPageLength={props.otherPageLength} onChange={onChange} />;
  }
  if (block.type === 'spacer') {
    return (
      <Box>
        {(Object.keys(spacingLabels) as Array<keyof typeof spacingLabels>).map((spacing) => (
          <Button key={spacing} selected={(block.spacing || 'medium') === spacing} onClick={() => onChange({ spacing })}>{spacingLabels[spacing]}</Button>
        ))}
      </Box>
    );
  }
  return (
    <>
      {canAlign(block.type) && (
        <Box mb={0.5}>
          {(Object.keys(alignmentLabels) as Array<keyof typeof alignmentLabels>).map((align) => (
            <Button key={align} icon={`align-${align}`} tooltip={alignmentLabels[align]} selected={(block.align || 'left') === align} onClick={() => onChange({ align })} />
          ))}
        </Box>
      )}
      {block.type === 'list' && (
        <Box mb={0.5}>
          <Button icon="list-ul" selected={block.listStyle !== 'number'} onClick={() => onChange({ listStyle: 'bullet' })}>Маркированный</Button>
          <Button icon="list-ol" selected={block.listStyle === 'number'} onClick={() => onChange({ listStyle: 'number' })}>Нумерованный</Button>
        </Box>
      )}
      {block.type === 'info' && (
        <Box mb={0.5}>
          {(Object.keys(infoLabels) as Array<keyof typeof infoLabels>).map((variant) => (
            <Button key={variant} selected={(block.variant || 'info') === variant} onClick={() => onChange({ variant })}>{infoLabels[variant]}</Button>
          ))}
          <Box color="label" mt={0.5}>Заголовок (необязательно)</Box>
          <Input fluid maxLength={100} value={block.infoTitle || ''} placeholder="Без заголовка" onChange={(infoTitle) => onChange({ infoTitle })} />
        </Box>
      )}
      <TextBlockEditor block={block} otherPageLength={props.otherPageLength} onChange={onChange} />
      {block.type === 'quote' && (
        <Box mt={0.5}>
          <Box color="label">Автор (необязательно)</Box>
          <Input fluid maxLength={100} value={block.author || ''} onChange={(author) => onChange({ author })} />
        </Box>
      )}
    </>
  );
}

function MoveButton(props: { direction: -1 | 1; unavailable: boolean; onClick: () => void }) {
  const { direction, unavailable, onClick } = props;
  const icon = direction === -1 ? 'arrow-up' : 'arrow-down';
  const tooltip = direction === -1 ? 'Выше' : 'Ниже';
  if (unavailable) {
    return <span aria-disabled="true" title={tooltip} style={{ display: 'inline-block', padding: '0 0.45em', opacity: 0.3, color: 'var(--color-text, currentColor)' }}><Icon name={icon} /></span>;
  }
  return <Button color="transparent" icon={icon} tooltip={tooltip} onClick={onClick} />;
}

function BlockPicker(props: { onSelect: (type: BlockType) => void; onCancel: () => void }) {
  return (
    <Box style={{ padding: '0.5rem', backgroundColor: 'var(--color-section, transparent)' }}>
      {blockTypes.map((type) => (
        <Button key={type} icon={blockIcons[type]} onClick={() => props.onSelect(type)}>
          {blockLabels[type]}
        </Button>
      ))}
      <Button color="transparent" icon="times" tooltip="Отмена" onClick={props.onCancel} />
    </Box>
  );
}

function Feedback(props: { message?: string }) {
  const { message } = props;
  if (!message || message === 'Сайт опубликован.' || message === 'Сайт снят с публикации.') {
    return null;
  }
  const success = [
    'Сайт создан. Сохраните или опубликуйте содержимое.',
    'Сайт удалён.',
    'Черновик сохранён. Публичная версия не изменена.',
  ].includes(message);
  return success ? <Box color="label" mb={0.5}>{message}</Box> : <NoticeBox danger>{message}</NoticeBox>;
}

function SiteEditor(props: { site: SitePage; categories: string[]; feedback?: string }) {
  const { site, categories, feedback } = props;
  const { act } = useBackend<Data>();
  const [title, setTitle] = useState(site.title);
  const [category, setCategory] = useState(site.category);
  const [editor, setEditor] = useState(() => createEditorState(site.blocks || []));
  const [preview, setPreview] = useState(false);
  const [settings, setSettings] = useState(false);
  const [confirmation, setConfirmation] = useState<'delete' | 'exit' | null>(null);
  const [insertion, setInsertion] = useState<{ afterId: number | null } | null>(null);
  const blocks = serializeBlocks(editor);
  const dirty = title !== site.title || category !== site.category ||
    JSON.stringify(blocks) !== JSON.stringify(site.blocks || []);
  const identity = { address: site.address, id: site.id, revision: site.revision };
  const payload = { ...identity, title, category, blocks };
  const size = blocks.reduce((sum, block) => sum + blockLength(block), 0);
  const invalid = !title.trim() || Array.from(title).length > 64 || size > 12000 ||
    blocks.some((block) => blockLength(block) > 1500 || !validFormat(block.text, block.format) || (block.type === 'table' && !validTable(block.text)));
  const full = blocks.length >= 40;
  const selectBlock = (type: BlockType, afterId: number | null) => {
    setEditor((old) => insertBlock(old, newBlock(type), afterId));
    setInsertion(null);
  };
  const insertionPoint = (afterId: number | null, label: string) => (
    insertion?.afterId === afterId ? (
      <BlockPicker
        onSelect={(type) => selectBlock(type, afterId)}
        onCancel={() => setInsertion(null)} />
    ) : (
      <Box textAlign="center" style={{ padding: '0.15rem 0' }}>
        <Button
          color="transparent"
          icon="plus"
          tooltip={label}
          disabled={full}
          onClick={() => setInsertion({ afterId })}>
          {label === 'Добавить блок' ? label : undefined}
        </Button>
      </Box>
    )
  );
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 2, padding: '0.5rem', backgroundColor: 'var(--color-base, var(--color-section, transparent))' }}>
        <Stack align="center" g={0.5}>
          <Stack.Item>
            <Button
              icon="arrow-left"
              tooltip="Мои сайты"
              onClick={() => dirty ? setConfirmation('exit') : act('site_home')} />
          </Stack.Item>
          <Stack.Item grow minWidth="0px">
            <Box bold style={{ overflowWrap: 'anywhere' }}>{title || 'Без названия'}</Box>
            <Box color="label" style={{ overflowWrap: 'anywhere', fontSize: '0.9em' }}>
              ntnet://{site.address} · {site.published ? 'Опубликован' : 'Черновик'} · ред. {site.revision}
            </Box>
          </Stack.Item>
          <Stack.Item>
            <Button
              icon="cog"
              selected={settings}
              tooltip="Настройки сайта"
              onClick={() => setSettings(!settings)} />
          </Stack.Item>
        </Stack>
        {settings && (
          <Box mt={1}>
            <Box color="label">Название</Box>
            <Input fluid maxLength={64} value={title} onChange={setTitle} />
            <Box color="label" mt={0.5}>Категория</Box>
            <Dropdown
              options={categories}
              selected={category}
              onSelected={(value) => setCategory(value)} />
            <Box mt={0.5}>
              <Button icon="trash" color="transparent" onClick={() => setConfirmation('delete')}>Удалить сайт</Button>
            </Box>
          </Box>
        )}
        <Box mt={0.5}>
          <Button icon="edit" selected={!preview} onClick={() => setPreview(false)}>Редактор</Button>
          <Button icon="eye" selected={preview} onClick={() => setPreview(true)}>Предпросмотр</Button>
          <Button
            icon="save"
            tooltip="Сохранить без публикации"
            disabled={invalid}
            onClick={() => act('site_save', payload)}>Сохранить</Button>
          <Button
            icon="globe"
            color="good"
            disabled={invalid}
            onClick={() => act('site_publish', payload)}>Опубликовать</Button>
          {!!site.published && <Button
            icon="eye-slash"
            tooltip="Снять с публикации"
            disabled={dirty}
            onClick={() => act('site_unpublish', identity)} />}
        </Box>
        <Box color={invalid ? 'bad' : 'label'} style={{ fontSize: '0.9em' }}>
          {blocks.length}/40 блоков · {size}/12000 символов{dirty ? ' · Не сохранено' : ''}{invalid ? ' · Проверьте лимиты и название' : ''}
        </Box>
        <Feedback message={feedback} />
        {confirmation && (
          <Box mt={0.5}>
            <NoticeBox danger={confirmation === 'delete'}>
              {confirmation === 'delete' ? 'Удалить сайт, его черновик и опубликованную страницу навсегда?' : 'Выйти без сохранения изменений?'}
            </NoticeBox>
            <Button color="bad" onClick={() => {
              if (confirmation === 'delete') {
                act('site_delete', identity);
              } else {
                act('site_home');
              }
              setConfirmation(null);
            }}>{confirmation === 'delete' ? 'Удалить навсегда' : 'Выйти без сохранения'}</Button>
            <Button onClick={() => setConfirmation(null)}>Отмена</Button>
          </Box>
        )}
      </div>
      {preview ? (
        <SiteView title={title} category={category} owner={site.owner} blocks={blocks} />
      ) : (
        <Box mt={1}>
          <Stack align="center">
            <Stack.Item grow><Box bold>Содержимое</Box></Stack.Item>
            <Stack.Item>
              <Button
                color="transparent"
                icon="compress"
                tooltip="Свернуть все"
                disabled={!blocks.length}
                onClick={() => setEditor((old) => collapseAll(old, true))}>Свернуть все</Button>
              <Button
                color="transparent"
                icon="expand"
                tooltip="Развернуть все"
                disabled={!blocks.length}
                onClick={() => setEditor((old) => collapseAll(old, false))}>Развернуть все</Button>
            </Stack.Item>
          </Stack>
          {!blocks.length && <Box color="label" textAlign="center" mt={1}>Добавьте первый блок страницы.</Box>}
          {insertionPoint(null, blocks.length ? 'Вставить в начало' : 'Добавить блок')}
          {editor.blocks.map((block, index) => (
            <div key={block.editorId}>
              <div style={{ border: '1px solid var(--color-border, currentColor)', borderRadius: '3px', padding: '0.4rem 0.5rem', backgroundColor: 'var(--color-section, transparent)' }}>
                <Stack align="center" g={0.5}>
                  <Stack.Item>
                    <Button
                      color="transparent"
                      icon={block.collapsed ? 'chevron-right' : 'chevron-down'}
                      tooltip={block.collapsed ? 'Развернуть' : 'Свернуть'}
                      onClick={() => setEditor((old) => editBlock(old, block.editorId, { collapsed: !block.collapsed }))} />
                  </Stack.Item>
                  <Stack.Item grow minWidth="0px">
                    <Box style={{ overflowWrap: 'anywhere' }}>
                      <Box inline color="label" mr={0.5}>{index + 1}.</Box>
                      <Button
                        color="transparent"
                        icon={blockIcons[block.type]}
                        tooltip={block.collapsed ? 'Развернуть блок' : 'Свернуть блок'}
                        onClick={() => setEditor((old) => editBlock(old, block.editorId, { collapsed: !block.collapsed }))}>{blockLabels[block.type]}</Button>
                    </Box>
                    {block.collapsed && <Box color="label" style={{ overflowWrap: 'anywhere', fontSize: '0.9em' }}>{blockSummary(block)}</Box>}
                  </Stack.Item>
                  <Stack.Item shrink={0}>
                    <MoveButton direction={-1} unavailable={index === 0} onClick={() => setEditor((old) => moveBlock(old, block.editorId, -1))} />
                    <MoveButton direction={1} unavailable={index === blocks.length - 1} onClick={() => setEditor((old) => moveBlock(old, block.editorId, 1))} />
                    <Button
                      color="transparent"
                      icon="copy"
                      tooltip="Дублировать блок"
                      disabled={full}
                      onClick={() => setEditor((old) => duplicateBlock(old, block.editorId))} />
                    <Button color="transparent" icon="trash" tooltip="Удалить блок" onClick={() => {
                      setEditor((old) => removeBlock(old, block.editorId));
                      if (insertion?.afterId === block.editorId) {
                        setInsertion(null);
                      }
                    }} />
                  </Stack.Item>
                </Stack>
                {!block.collapsed && (
                  <Box mt={0.5}>
                    <BlockEditor block={block} otherPageLength={size - blockLength(block)} onChange={(changes) => setEditor((old) => editBlock(old, block.editorId, changes))} />
                  </Box>
                )}
              </div>
              {insertionPoint(block.editorId, index === blocks.length - 1 ? 'Добавить блок' : 'Вставить блок')}
            </div>
          ))}
        </Box>
      )}
    </div>
  );
}

function SiteList(props: { sites: SiteInfo[]; categories: string[] }) {
  const { sites, categories } = props;
  const { act } = useBackend<Data>();
  const [address, setAddress] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Прочее');
  return (
    <>
      <Section title="Мои сайты">
        {!sites.length && <Box>У вас пока нет сайтов.</Box>}
        {sites.map((site) => (
          <Box key={site.id} mb={1}>
            <Stack align="center">
              <Stack.Item grow minWidth="0px">
                <Box bold style={{ overflowWrap: 'anywhere' }}>{site.title}</Box>
                <Box color="label" style={{ overflowWrap: 'anywhere' }}>ntnet://{site.address} · {site.published ? 'Опубликован' : 'Черновик'}</Box>
              </Stack.Item>
              <Stack.Item>
                <Button icon="edit" onClick={() => act('site_select', { address: site.address, id: site.id })}>Редактировать</Button>
              </Stack.Item>
            </Stack>
          </Box>
        ))}
      </Section>
      <Section title="Создать сайт">
        <Box>Адрес (3–32 латинские буквы, цифры и дефисы)</Box>
        <Input fluid value={address} maxLength={32} placeholder="orbita" onChange={setAddress} />
        <Box mt={1}>Название</Box>
        <Input
          fluid
          value={title}
          maxLength={64}
          placeholder="Закусочная «Орбита»"
          onChange={setTitle} />
        <Box mt={1}>Категория</Box>
        <Dropdown
          options={categories}
          selected={category}
          onSelected={(value) => setCategory(value)} />
        <Box mt={2}>
          <Button
            icon="plus"
            disabled={sites.length >= 3 || !title.trim() || !/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/i.test(address)}
            onClick={() => act('site_create', { address, title, category })}>Создать сайт</Button>
        </Box>
      </Section>
    </>
  );
}

export function NtosNTnetStudio() {
  const { data } = useBackend<Data>();
  const { connected, authenticated, feedback, sites = [], categories = [], selected } = data;
  return (
    <NtosWindow width={700} height={720}>
      <NtosWindow.Content scrollable>
        {!connected ? (
          <NoticeBox danger>Нет подключения к NTnet.</NoticeBox>
        ) : !authenticated ? (
          <NoticeBox danger>Для управления сайтами требуется активный персонаж.</NoticeBox>
        ) : selected ? (
          <SiteEditor
            key={`${selected.id}:${selected.revision}`}
            site={selected}
            categories={categories}
            feedback={feedback} />
        ) : (
          <>
            <Feedback message={feedback} />
            <SiteList sites={sites} categories={categories} />
          </>
        )}
      </NtosWindow.Content>
    </NtosWindow>
  );
}
