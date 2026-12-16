// Central FontAwesome configuration. Imported once in src/app/layout.tsx.
// We import the core CSS ourselves and disable FontAwesome's automatic CSS
// injection, which otherwise causes a flash of oversized icons under Next.js SSR.
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';

config.autoAddCss = false;
