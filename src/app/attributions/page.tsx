'use client';

// Image credits — license/author provenance for every self-hosted image served
// by apresolver (Wikimedia Commons; CC BY / CC BY-SA require this credit).

import { useQuery } from '@tanstack/react-query';
import { Container } from '@mantine/core';
import { GearLoader } from '@/components/ui';
import { qk } from '@/lib/api/queryKeys';
import { imageService, type ImageAttribution } from '@/features/shared/services/imageService';
import styles from './page.module.scss';

function AttributionRow({ item }: { item: ImageAttribution }) {
  return (
    <li className={styles.row}>
      <span className={styles.file}>{item.title ?? item.file}</span>
      <span className={styles.credit}>
        {item.author ? <span dangerouslySetInnerHTML={{ __html: item.author }} /> : 'Unknown author'}
        {' · '}
        {item.license_url ? (
          <a href={item.license_url} target="_blank" rel="noopener noreferrer">
            {item.license ?? 'License'}
          </a>
        ) : (
          item.license ?? ''
        )}
        {item.source_page_url && (
          <>
            {' · '}
            <a href={item.source_page_url} target="_blank" rel="noopener noreferrer">
              Source
            </a>
          </>
        )}
      </span>
    </li>
  );
}

export default function AttributionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: qk.resolver.imageAttributions(),
    queryFn: ({ signal }) => imageService.attributions(signal),
    staleTime: Infinity,
    meta: { suppressGlobalError: true },
  });

  return (
    <Container size="md" className={styles.root}>
      <h1 className={styles.title}>Image credits</h1>
      <p className={styles.intro}>
        Vehicle and part imagery on PartLogiq is sourced from freely licensed works
        (Wikimedia Commons — public domain, CC0, CC BY and CC BY-SA). Images may have
        been cropped and resized. Individual credits:
      </p>

      {isLoading && (
        <div className={styles.loading}>
          <GearLoader label="Loading credits" />
        </div>
      )}

      {!isLoading && (!data || data.length === 0) && (
        <p className={styles.empty}>No attributed images are currently being served.</p>
      )}

      {!!data?.length && (
        <ul className={styles.list}>
          {data.map((item) => (
            <AttributionRow key={item.file} item={item} />
          ))}
        </ul>
      )}
    </Container>
  );
}
