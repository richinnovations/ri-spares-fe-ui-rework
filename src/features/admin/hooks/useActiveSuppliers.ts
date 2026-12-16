import { useEffect, useState } from 'react';
import axios from 'axios';
import { supplierApi, Supplier } from '@/lib/api/supplierApi';

export function useActiveSuppliers(enabled: boolean = true) {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();

        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await supplierApi.getActiveSuppliers(controller.signal);
                setSuppliers(data);
            } catch (err) {
                if (axios.isCancel(err) || (err as Error).name === 'CanceledError') return;
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };

        load();
        return () => controller.abort();
    }, [enabled]);

    return { suppliers, loading, error };
}