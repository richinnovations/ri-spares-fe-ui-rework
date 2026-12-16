import { render, screen } from '@testing-library/react';
import { Loader, MantineProvider } from '@mantine/core';
import { moduleThemes } from '@/providers/theme/themes';
import { GearLoader } from './GearLoader';
import { ChatGearLoader } from './ChatGearLoader';
import { CarLineLoader } from './CarLineLoader';

describe('Loader family', () => {
  it('GearLoader announces as status with the given label', () => {
    render(<GearLoader label="Loading parts" />);
    expect(screen.getByRole('status', { name: 'Loading parts' })).toBeInTheDocument();
  });

  it('ChatGearLoader defaults to a "Loading" status', () => {
    render(<ChatGearLoader />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('CarLineLoader renders the track and car artwork', () => {
    const { container } = render(<CarLineLoader size="lg" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(container.querySelectorAll('svg')).toHaveLength(1);
    expect(container.querySelectorAll('circle')).toHaveLength(4); // two wheels + two hubs
  });

  it('decorative loaders are hidden from assistive tech', () => {
    render(<GearLoader decorative />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('the theme swaps every Mantine <Loader /> for the gear mesh', () => {
    const { container } = render(
      <MantineProvider theme={moduleThemes.customer}>
        <Loader />
      </MantineProvider>,
    );
    expect(container.querySelector('svg[class*="mantineGear"]')).toBeInTheDocument();
  });
});
