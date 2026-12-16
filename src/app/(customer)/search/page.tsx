'use client';

import { useEffect, Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ProductListingPage } from '@/features/search/components/ProductListing';
import { GearLoader } from '@/components/ui';
import { useAppDispatch } from '@/store/hooks';
import { performSearch } from '@/store/modules/search/extra-reducers';
import type { SearchMode } from '@/features/search/types/searchTypes';
import type { MappedProduct } from '@/features/search/services/searchService';
import { writeProductHandoff } from '@/features/product/utils/product.utils';
import { buildFollowUpSearchParams } from '@/features/search/utils/followUpSearch';
import {
    parseVehicleContextParam,
    toSearchVehicleContext,
} from '@/features/search/utils/vehicleContext';
import classes from './page.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const SEARCH_MODES: SearchMode[] = ['semantic', 'part', 'vin', 'vin_parts', 'text', 'image'];
const toSearchMode = (m: string | null): SearchMode =>
    SEARCH_MODES.includes(m as SearchMode) ? (m as SearchMode) : 'semantic';

function SearchContent() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const searchParams = useSearchParams();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const query = searchParams.get('q') || '';
    const mode = toSearchMode(searchParams.get('mode'));
    const stParam = searchParams.get('st') || undefined;
    const vcParam = searchParams.get('vc');
    const [searchInput, setSearchInput] = useState(query);

    useEffect(() => { setSearchInput(query); }, [query]);

    // URL is the source of truth; this effect pushes it into Redux. `oq`
    // anchors refinements to the true original query across turns/reloads;
    // `vc` (snake_case resolver shape) becomes the backend's camelCase
    // vehicleContext so a settled vehicle skips text re-resolution.
    useEffect(() => {
        if (query || mode === 'image') {
            const vehicleContext = toSearchVehicleContext(parseVehicleContextParam(vcParam));
            const originalQuery = searchParams.get('oq') || query;
            dispatch(performSearch({ query, mode, sessionToken: stParam, originalQuery, vehicleContext }));
        }
    }, [query, mode, stParam, vcParam, searchParams, dispatch]);

    const handleFollowUpSearch = (q: string, m: string, st?: string, vc?: string) => {
        const params = buildFollowUpSearchParams(searchParams, { q, mode: m, st, vc });
        router.push(`/search?${params.toString()}`);
    };

    const handleProductClick = (p: MappedProduct) => {
        const vehicleContext = vcParam ? JSON.parse(decodeURIComponent(vcParam)) : null;
        const id = writeProductHandoff(p, vehicleContext);
        if (!id) return; // nothing routable — a product without any identifier
        router.push(`/product/${id}`);
    };

    return (
        <>
            <section className={classes.searchIntro} aria-labelledby="search-heading">
                <div className={classes.searchContent}>
                    <span className={classes.eyebrow}>{ar ? 'البحث عن قطع الغيار' : 'PARTS FINDER'}</span>
                    <h1 id="search-heading">{ar ? 'اعثر على القطعة المناسبة' : 'Find your next part'}</h1>
                    <p>{ar ? 'ابحث باسم القطعة أو رقمها أو رقم الهيكل، أو صف ما تحتاج إليه.' : 'Search by part name, part number, VIN, or describe what you need.'}</p>
                    <form className={classes.searchForm} onSubmit={(event) => {
                        event.preventDefault();
                        const value = searchInput.trim();
                        if (value) {
                            const params = new URLSearchParams({ q: value, mode: mode === 'vin' ? 'vin' : 'semantic' });
                            router.push(`/search?${params.toString()}`);
                        }
                    }}>
                        <label className={classes.visuallyHidden} htmlFor="parts-search">{ar ? 'البحث عن قطع' : 'Search for parts'}</label>
                        <input id="parts-search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder={ar ? 'مثال: فحمات الفرامل أو رقم القطعة' : 'Try brake pads or a part number'} />
                        <button type="submit">{ar ? 'بحث' : 'Search parts'}</button>
                    </form>
                </div>
            </section>
            {(query || mode === 'image') && <ProductListingPage onProductClick={handleProductClick} onSearch={handleFollowUpSearch} />}
        </>
    );
}

export default function SearchPage() {
    return (
        <Suspense
            fallback={
                <div className={classes.fallback}>
                    <GearLoader size="lg" label="Loading search" />
                </div>
            }
        >
            <SearchContent />
        </Suspense>
    );
}
