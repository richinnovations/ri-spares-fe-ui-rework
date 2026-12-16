import { render, screen } from '@testing-library/react';
import { Table } from './Table';

describe('Table', () => {
    it('renders semantic children inside a scroll wrapper', () => {
        render(
            <Table ariaLabel="Addresses">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>City</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Home</td>
                        <td>Berlin</td>
                    </tr>
                </tbody>
            </Table>
        );

        const table = screen.getByRole('table', { name: 'Addresses' });
        expect(table).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'City' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'Berlin' })).toBeInTheDocument();
    });
});
