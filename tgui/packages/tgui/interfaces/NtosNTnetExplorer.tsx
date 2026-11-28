import { useState } from 'react';
import { Box, Button, Dropdown, Input, NoticeBox, Stack } from 'tgui-core/components';
import type { BooleanLike } from 'tgui-core/react';

import { useBackend } from '../backend';
import { NtosWindow } from '../layouts';
import { SiteView, type SiteInfo, type SitePage } from './NtosNTnet/Shared';

type Data = {
  connected: BooleanLike;
  feedback?: string;
  catalog: SiteInfo[];
  categories: string[];
  address?: string;
  canBack: BooleanLike;
  page?: SitePage;
};

export function NtosNTnetExplorer() {
  const { act, data } = useBackend<Data>();
  const { connected, feedback, catalog = [], categories = [], address, canBack, page } = data;
  const [addressDraft, setAddressDraft] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Все сайты');
  const addressValue = addressDraft ?? (address ? `ntnet://${address}` : '');
  const open = (value: string) => {
    if (!connected || !value.trim()) {
      return;
    }
    setAddressDraft(null);
    act('web_open', { address: value.trim() });
  };
  const navigate = (action: 'web_back' | 'web_home' | 'web_refresh') => {
    setAddressDraft(null);
    act(action);
  };
  const query = search.trim().toLowerCase();
  const visible = catalog.filter((site) =>
    (category === 'Все сайты' || site.category === category) &&
    (!query || site.title.toLowerCase().includes(query) || site.address.includes(query)),
  );

  return (
    <NtosWindow width={460} height={610}>
      <NtosWindow.Content scrollable>
        <Box mb={1}>
          <Stack align="center" g={0.5}>
            <Stack.Item shrink={0}>
              <Button icon="arrow-left" tooltip="Назад" disabled={!connected || !canBack} onClick={() => navigate('web_back')} />
            </Stack.Item>
            <Stack.Item shrink={0}>
              <Button icon="home" tooltip="Домой — каталог сайтов" disabled={!connected} onClick={() => navigate('web_home')} />
            </Stack.Item>
            <Stack.Item grow minWidth="0px">
              <Input
                fluid
                maxLength={40}
                placeholder="ntnet://адрес"
                value={addressValue}
                onChange={setAddressDraft}
                onEnter={open}
              />
            </Stack.Item>
            <Stack.Item shrink={0}>
              <Button icon="arrow-right" tooltip="Перейти по адресу" disabled={!connected || !addressValue.trim()} onClick={() => open(addressValue)} />
            </Stack.Item>
            <Stack.Item shrink={0}>
              <Button icon="sync" tooltip="Обновить страницу" disabled={!connected} onClick={() => navigate('web_refresh')} />
            </Stack.Item>
          </Stack>
        </Box>
        {!!feedback && <NoticeBox>{feedback}</NoticeBox>}
        {!connected ? (
          <NoticeBox danger>Нет подключения к NTnet.</NoticeBox>
        ) : address ? (
          page ? (
            <SiteView title={page.title} category={page.category} owner={page.owner} blocks={page.blocks || []} />
          ) : (
            <NoticeBox danger>Сайт не найден или снят с публикации.</NoticeBox>
          )
        ) : (
          <Box style={{ minWidth: 0, overflowWrap: 'anywhere', padding: '0.85rem 1rem', backgroundColor: 'var(--color-section, transparent)' }}>
            <Box style={{ fontSize: '1.5em' }} bold mb={1}>Сайты станции</Box>
            <Box color="label" mb={1}>Откройте страницу по адресу или найдите сайт в каталоге.</Box>
            <Input fluid placeholder="Поиск по названию или адресу" maxLength={64} value={search} onChange={setSearch} />
            <Box mt={1} mb={2}>
              <Dropdown options={['Все сайты', ...categories]} selected={category} onSelected={setCategory} />
            </Box>
            <Box color="label" mb={1}>Найдено: {visible.length}</Box>
            {!visible.length && <Box>Нет подходящих опубликованных сайтов.</Box>}
            {visible.map((site, index) => (
              <div key={site.id} style={{ padding: '0.65em 0', minWidth: 0 }}>
                {index > 0 && <div style={{ height: '1px', backgroundColor: 'currentColor', opacity: 0.2, marginBottom: '0.65em' }} />}
                <Stack align="center">
                  <Stack.Item grow minWidth="0px">
                    <Box bold>{site.title}</Box>
                    <Box color="label" style={{ fontSize: '0.9em' }}>ntnet://{site.address}</Box>
                    <Box color="label" style={{ fontSize: '0.85em' }}>{site.category} · {site.owner}</Box>
                  </Stack.Item>
                  <Stack.Item shrink={0}>
                    <Button icon="external-link-alt" tooltip="Открыть сайт" onClick={() => open(site.address)} />
                  </Stack.Item>
                </Stack>
              </div>
            ))}
          </Box>
        )}
      </NtosWindow.Content>
    </NtosWindow>
  );
}
