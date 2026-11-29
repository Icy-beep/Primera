import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Modal, NoticeBox, Section, Stack, TextArea } from 'tgui-core/components';
import type { SiteBlock } from './BlockData';
import { getMarkupHint } from './MarkupHints';
import { analyzePage, EXTERNAL_LIMIT, exportPage, type ImportMode, pageContentLength, type PageFormat, pageFormats, planPageImport, SOURCE_LIMIT } from './PageTransfer';
import { applyQuickFix, getQuickFixes, quickFixPreview } from './QuickFix';
import { SiteView } from './Shared';

type Props = {
  blocks: SiteBlock[];
  markupError: string | null;
  title: string;
  category: string;
  owner: string;
  onApply: (blocks: SiteBlock[], mode: ImportMode) => boolean;
  onClose: () => void;
};
const formats = Object.keys(pageFormats) as PageFormat[];
function FormatButtons(props: { value: PageFormat | 'auto'; auto?: boolean; onSelect: (format: PageFormat | 'auto') => void }) {
  return <Box mb={0.5}>
    {props.auto && <Button selected={props.value === 'auto'} onClick={() => props.onSelect('auto')}>Авто</Button>}
    {formats.map((format) => <Button key={format} selected={props.value === format} onClick={() => props.onSelect(format)}>{pageFormats[format]}</Button>)}
  </Box>;
}
function Warnings(props: { warnings: string[] }) {
  if (!props.warnings.length) return null;
  return <NoticeBox>
    <Box bold>Предупреждения: {props.warnings.length}</Box>
    {props.warnings.map((message) => <Box key={message} mt={0.25}>{message}</Box>)}
  </NoticeBox>;
}
export function PageTransferPanel(props: Props) {
  const [tab, setTab] = useState<'import' | 'export'>('import');
  const [source, setSource] = useState('');
  const [analyzed, setAnalyzed] = useState<string | null>(null);
  const [format, setFormat] = useState<PageFormat | 'auto'>('auto');
  const [exportFormat, setExportFormat] = useState<PageFormat>('ntnet');
  const [method, setMethod] = useState<ImportMode>('replace');
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState(false);
  const exportField = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { if (exportField.current) exportField.current.readOnly = true; }, [tab, exportFormat, props.markupError]);
  const inputLimit = format === 'auto' || format === 'ntnet' ? SOURCE_LIMIT : EXTERNAL_LIMIT;
  const current = analyzed !== null && analyzed === source;
  const result = useMemo(() => analyzed === null ? null : analyzePage(analyzed, format), [analyzed, format]);
  const plan = useMemo(() => {
    if (!result?.ok || !current) return null;
    if (method === 'append' && props.markupError) return { error: 'Сначала исправьте текущий свободный документ или выберите замену.' };
    try { return { blocks: planPageImport(props.blocks, result.blocks, method) }; }
    catch (error) { return { error: error instanceof Error ? error.message : 'Не удалось объединить страницы.' }; }
  }, [result, current, method, props.blocks, props.markupError]);
  const output = useMemo(() => tab === 'export' && !props.markupError ? exportPage(props.blocks, exportFormat) : null, [tab, props.blocks, props.markupError, exportFormat]);
  const reset = () => { setConfirm(false); setFailed(false); setHint(false); };
  const needsConfirmation = !!props.markupError || (method === 'replace' && props.blocks.length > 0) || !!result?.warnings.length;
  const failure = current && result && !result.ok ? result.failure : undefined;
  const fixes = useMemo(() => failure && analyzed !== null ? getQuickFixes(analyzed, failure) : [], [failure, analyzed]);
  const changeSource = (value: string) => { setSource(value); setAnalyzed(null); reset(); };
  const button = plan && 'blocks' in plan && plan.blocks;
  return <Modal>
    <Box style={{ width: '40rem', maxWidth: '90vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column', textAlign: 'left', overflowWrap: 'anywhere' }}>
      <Section title="Импорт / экспорт" buttons={<Button icon="times" tooltip="Закрыть" onClick={props.onClose} />}>
        <Button selected={tab === 'import'} onClick={() => { setTab('import'); reset(); }}>Импорт</Button>
        <Button selected={tab === 'export'} onClick={() => { setTab('export'); reset(); }}>Экспорт</Button>
      </Section>
      <div style={{ overflowY: 'auto', minHeight: 0, flex: '1 1 auto' }}>
        {tab === 'import' ? <Section title="Исходный документ">
          <FormatButtons value={format} auto onSelect={(next) => { setFormat(next); reset(); }} />
          <TextArea fluid height="12em" value={source} placeholder="Вставьте документ через Ctrl+V" onChange={changeSource} />
          <Box color={source.length > inputLimit ? 'bad' : 'label'}>{source.length}/{inputLimit} единиц UTF-16</Box>
          <Button icon="search" disabled={source.length > inputLimit} onClick={() => { setAnalyzed(source); reset(); }}>Анализ / предпросмотр</Button>
          {!current && <Box color="label">Нажмите «Анализ», чтобы обработать документ. Изменения текста требуют повторного анализа.</Box>}
          {current && result?.detection && <Box mt={0.5}>{result.detection.note}</Box>}
          {current && result?.ok && <Box color="label">Формат: {pageFormats[result.format]} · {result.blocks.length} блоков · {result.length} символов · 0 ошибок</Box>}
          {current && result && !result.ok && <NoticeBox danger>{result.error}</NoticeBox>}
          {failure && <Box>
            <Button icon="question-circle" selected={hint} onClick={() => setHint(!hint)}>Как исправить?</Button>
            {hint && <Box mt={0.5}>
              <Box>{failure.diagnostic.detail || getMarkupHint(failure.error).explanation}</Box>
              {getMarkupHint(failure.error).example && <Box mt={0.5}>
                <Box color="bad">Неправильно — пример</Box>
                <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{getMarkupHint(failure.error).example?.incorrect}</pre>
                <Box color="good">Правильно — пример</Box>
                <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{getMarkupHint(failure.error).example?.correct}</pre>
              </Box>}
              {fixes.map((fix) => {
                const preview = quickFixPreview(source, fix);
                return <Box key={`${fix.from}:${fix.to}:${fix.replacement}`} mt={0.5}>
                  <Box bold>{fix.label}</Box>
                  <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{preview.before}</pre>
                  <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{preview.after}</pre>
                  <Button icon="wrench" onClick={() => {
                    const next = applyQuickFix(source, fix);
                    if (next !== null) { setSource(next); setAnalyzed(next); reset(); }
                  }}>Применить к импорту</Button>
                </Box>;
              })}
            </Box>}
          </Box>}
          {current && result && <Warnings warnings={result.warnings} />}
          <Box mt={1}>
            <Button selected={method === 'replace'} onClick={() => { setMethod('replace'); reset(); }}>Заменить страницу</Button>
            <Button selected={method === 'append'} onClick={() => { setMethod('append'); reset(); }}>Добавить в конец</Button>
          </Box>
          {props.markupError && <NoticeBox danger>Текущий свободный редактор содержит ошибку. Добавление и экспорт недоступны; замена потребует явного подтверждения отбрасывания текста.</NoticeBox>}
          {plan && 'error' in plan && <NoticeBox danger>{plan.error}</NoticeBox>}
          {button && <Section title="Предпросмотр итоговой страницы">
            <Box color="label">{button.length}/40 блоков · {pageContentLength(button)}/12000 символов · {result?.warnings.length || 0} предупреждений</Box>
            <SiteView title={props.title} category={props.category} owner={props.owner} blocks={button} />
          </Section>}
        </Section> : <Section title="Экспорт текущего черновика">
          <FormatButtons value={exportFormat} onSelect={(next) => { if (next !== 'auto') setExportFormat(next); }} />
          {props.markupError && <NoticeBox danger>Исправьте текущую разметку перед экспортом. Старый черновик не будет экспортирован.</NoticeBox>}
          {output && !output.ok && <NoticeBox danger>{output.error}</NoticeBox>}
          {output?.ok && <>
            <Warnings warnings={output.warnings} />
            {!output.warnings.length && <Box color="label">Потерь представления в проверенной модели не обнаружено.</Box>}
            <TextArea ref={exportField} fluid height="18em" value={output.text} onChange={() => {}} />
            <Button icon="copy" onClick={() => { exportField.current?.focus(); exportField.current?.select(); }}>Выделить текст</Button>
            <Box inline color="label">Ctrl+C — копировать</Box>
          </>}
        </Section>}
      </div>
      <Box mt={0.5} style={{ flex: '0 0 auto' }}>
        {tab === 'import' && <>
          {confirm && <NoticeBox>{props.markupError ? 'Отбросить некорректный свободный текст и заменить его импортом? ' : method === 'replace' ? 'Заменить текущий черновик? ' : 'Добавить содержимое? '}{result?.warnings.length ? 'Подтвердите указанные преобразования и потери оформления.' : ''}</NoticeBox>}
          {failed && <NoticeBox danger>Импорт не применён: нативное редактирование недоступно. Черновик не изменён.</NoticeBox>}
          <Stack align="center" wrap="wrap">
            <Stack.Item><Button icon={confirm ? 'check' : 'download'} color={confirm ? 'bad' : 'good'} disabled={!button} onClick={() => {
              if (!button) return;
              if (needsConfirmation && !confirm) { setConfirm(true); return; }
              if (!props.onApply(button, method)) setFailed(true);
            }}>{confirm ? 'Подтвердить импорт' : method === 'replace' ? 'Заменить' : 'Добавить'}</Button></Stack.Item>
            {confirm && <Stack.Item><Button onClick={() => setConfirm(false)}>Не применять</Button></Stack.Item>}
            <Stack.Item grow><Box color="label">Только локальный черновик, без сохранения и публикации.</Box></Stack.Item>
          </Stack>
        </>}
        <Button onClick={props.onClose}>{tab === 'import' ? 'Отмена' : 'Закрыть'}</Button>
      </Box>
    </Box>
  </Modal>;
}
