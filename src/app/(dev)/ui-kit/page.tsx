'use client';

import { useState } from 'react';
import {
  Button,
  Chip,
  DetailItem,
  Icon,
  NavItem,
  SearchBar,
  Select,
  Surface,
  Tabs,
  Tag,
} from '@/components/ui';
import type { IconName } from '@/components/ui';
import classes from './page.module.scss';

const ICON_SAMPLE: IconName[] = [
  'search', 'cart', 'heart', 'heartOutline', 'bookmark', 'star', 'starOutline',
  'chevronDown', 'arrowRight', 'check', 'checkCircle', 'info', 'warning', 'plus',
  'trash', 'user', 'bell', 'filter', 'car', 'truck', 'location', 'dollar',
];

type ModuleName = 'customer' | 'supplier' | 'admin';
const MODULES: ModuleName[] = ['customer', 'supplier', 'admin'];

export default function UiKitPage() {
  const [tab, setTab] = useState('overview');
  const [activeChip, setActiveChip] = useState('oem');
  const [module, setModule] = useState<ModuleName>('customer');
  const [demoSearch, setDemoSearch] = useState('');
  const [demoSelect, setDemoSelect] = useState('part');

  return (
    <div className={classes.page} data-module={module}>
      <h1 className={classes.title}>PartLogiq UI Kit</h1>
      <p className={classes.subtitle}>
        Design-system primitives (Phase 1) — per-module MD3 tokens, FontAwesome icons.
      </p>

      <section className={classes.section}>
        <h2 className={classes.heading}>Module theme</h2>
        <div className={classes.row}>
          {MODULES.map((m) => (
            <Chip key={m} label={m} active={module === m} onClick={() => setModule(m)} />
          ))}
        </div>
        <p className={classes.subtitle}>
          Switch modules to see every primitive below re-theme via <code>data-module</code> —
          same components, different tokens.
        </p>
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Buttons</h2>
        <div className={classes.row}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" leftIcon="cart">Add to Cart</Button>
          <Button variant="secondary" rightIcon="arrowRight">Continue</Button>
          <Button variant="icon" aria-label="Favorite"><Icon name="heart" /></Button>
          <Button variant="primary" disabled>Disabled</Button>
          <Button variant="primary" loading>Loading</Button>
        </div>
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Tags (status)</h2>
        <div className={classes.row}>
          <Tag label="Neutral" tone="neutral" />
          <Tag label="Primary" tone="primary" />
          <Tag label="In Stock" tone="success" leftIcon="checkCircle" />
          <Tag label="Info" tone="info" leftIcon="info" />
          <Tag label="Low Stock" tone="warning" leftIcon="warning" />
          <Tag label="Medium" tone="primary" size="md" />
        </div>
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Chips (selectable)</h2>
        <div className={classes.row}>
          {['oem', 'aftermarket', 'genuine'].map((v) => (
            <Chip key={v} label={v.toUpperCase()} active={activeChip === v} onClick={() => setActiveChip(v)} />
          ))}
          <Chip label="Filter" variant="regular" leftIcon="filter" />
        </div>
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Search Bar</h2>
        <SearchBar
          value={demoSearch}
          onValueChange={setDemoSearch}
          onSubmit={(v) => console.log('search', v)}
        />
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Select</h2>
        <Select
          options={[
            { value: 'part', label: 'Part #' },
            { value: 'vin', label: 'VIN' },
            { value: 'semantic', label: 'Smart Search' },
          ]}
          value={demoSelect}
          onChange={setDemoSelect}
          ariaLabel="Demo select"
        />
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Tabs</h2>
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'overview', label: 'Overview' },
            { value: 'specs', label: 'Specifications' },
            { value: 'fitment', label: 'Fitment' },
          ]}
        />
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Nav Items</h2>
        <div className={classes.row}>
          <NavItem href="#" label="Home" active />
          <NavItem href="#" label="Catalog" />
          <NavItem href="#" label="Suppliers" leftIcon="truck" />
        </div>
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Surface + DetailItems</h2>
        <Surface padding="lg" radius="lg" shadow withBorder className={classes.surfaceDemo}>
          <DetailItem label="Part Number" value="87139-0D010" direction="column" />
          <DetailItem label="Brand" value="Toyota" direction="column" />
          <DetailItem label="Category" value="Oils and Fluids" direction="column" />
          <DetailItem label="Type" value="OEM" direction="row" />
        </Surface>
      </section>

      <section className={classes.section}>
        <h2 className={classes.heading}>Icons</h2>
        <div className={classes.iconGrid}>
          {ICON_SAMPLE.map((name) => (
            <div key={name} className={classes.iconCell}>
              <Icon name={name} size="lg" />
              <span className={classes.iconName}>{name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
