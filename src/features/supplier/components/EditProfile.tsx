'use client';

// src/features/supplier/components/EditProfile.tsx
//
// Backed by GET/PUT /supplier/profile.
//
// Only businessName and phone are writable — SuppliersService.updateProfile()
// ignores every other field. Read-only account details are shown separately so
// suppliers aren't offered inputs that silently do nothing.

import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import {
  FaBuilding,
  FaCheckCircle,
  FaEnvelope,
  FaIdBadge,
  FaPhone,
  FaRedo,
  FaSave,
} from 'react-icons/fa';
import { supplierProfileService } from '../services/supplierProfileService';
import { toProfileInput, type ProfileInput, type SupplierProfile } from '../types/profile.types';

// ── Helpers ──────────────────────────────────────────────────────────────────

const humanize = (s: string) =>
  s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const statusColor = (status?: string) => {
  switch (status?.toUpperCase()) {
    case 'ACTIVE':
      return 'teal';
    case 'SUSPENDED':
    case 'INACTIVE':
      return 'red';
    case 'PENDING':
      return 'yellow';
    default:
      return 'gray';
  }
};

const percent = (v: number | string | null | undefined) => {
  if (v === null || v === undefined) return '—';
  const n = Number(v);
  if (Number.isNaN(n)) return '—';
  // commissionRate is stored as a fraction (0.15) in the scorecard maths.
  return `${(n * 100).toFixed(1)}%`;
};

/** Backend rejections worth showing; anything JSON-ish or long gets a generic line. */
function userFacingMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    const looksLikeJson = err.message.trim().startsWith('{') || err.message.includes('":');
    if (!looksLikeJson && err.message.length <= 160) return err.message;
  }
  return fallback;
}

type Errors = Partial<Record<keyof ProfileInput, string>>;

function validate(values: ProfileInput): Errors {
  const errors: Errors = {};
  if (!values.businessName.trim()) errors.businessName = 'Business name is required';
  if (!values.phone.trim()) errors.phone = 'Phone is required';
  return errors;
}

// ── Read-only account details ────────────────────────────────────────────────

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <Group gap="sm" wrap="nowrap" align="flex-start">
      <Box
        style={{
          backgroundColor: '#f1f5f9',
          padding: '8px',
          borderRadius: '6px',
          display: 'flex',
          marginTop: 2,
        }}
      >
        {icon}
      </Box>
      <Stack gap={0}>
        <Text size="xs" c="dimmed" fw={600}>
          {label}
        </Text>
        <Text size="sm" fw={500} style={{ color: '#1e293b' }}>
          {value}
        </Text>
      </Stack>
    </Group>
  );
}

function AccountDetails({ profile }: { profile: SupplierProfile }) {
  return (
    <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
      <Group justify="space-between" mb="lg">
        <Title order={4} fw={800} style={{ color: '#1e293b' }}>
          Account Details
        </Title>
        {profile.status && (
          <Badge variant="light" color={statusColor(profile.status)}>
            {humanize(profile.status)}
          </Badge>
        )}
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
        <DetailRow
          icon={<FaEnvelope size={13} color="#64748b" />}
          label="Email"
          value={profile.email ?? '—'}
        />
        <DetailRow
          icon={<FaIdBadge size={13} color="#64748b" />}
          label="Supplier Code"
          value={profile.supplierCode ?? '—'}
        />
        {profile.rating !== undefined && (
          <DetailRow
            icon={<FaCheckCircle size={13} color="#64748b" />}
            label="Rating"
            value={profile.rating === null ? '—' : Number(profile.rating).toFixed(1)}
          />
        )}
        {profile.commissionRate !== undefined && (
          <DetailRow
            icon={<FaBuilding size={13} color="#64748b" />}
            label="Commission Rate"
            value={percent(profile.commissionRate)}
          />
        )}
      </SimpleGrid>

      <Text size="xs" c="dimmed" mt="lg">
        These fields are managed by PartLogiQ. Contact support if something looks wrong.
      </Text>
    </Paper>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

export default function EditProfile() {
  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [values, setValues] = useState<ProfileInput>({ businessName: '', phone: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await supplierProfileService.get();
      setProfile(data);
      setValues(toProfileInput(data));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[profile] failed to load', err);
      setProfile(null);
      setLoadError("We couldn't load your profile. Please try again.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setField = <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSaved(false);
  };

  const isDirty =
    profile !== null &&
    (values.businessName !== (profile.businessName ?? '') ||
      values.phone !== (profile.phone ?? ''));

  const handleSave = async () => {
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const updated = await supplierProfileService.update(values);
      setProfile(updated);
      setValues(toProfileInput(updated));
      setSaved(true);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[profile] save failed', err);
      setSaveError(userFacingMessage(err, "We couldn't save your changes. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!profile) return;
    setValues(toProfileInput(profile));
    setErrors({});
    setSaveError(null);
    setSaved(false);
  };

  const loading = profile === null && !loadError;

  if (loadError) {
    return (
      <Stack gap="xl">
        <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
          Edit Profile
        </Title>
        <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
          <Stack align="center" gap="sm" py="xl">
            <Title order={4}>Something went wrong</Title>
            <Text c="dimmed" ta="center" maw={400}>
              {loadError}
            </Text>
            <Button
              variant="light"
              color="blue"
              mt="sm"
              leftSection={<FaRedo size={12} />}
              onClick={() => void load()}
            >
              Retry
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      <Stack gap={2}>
        <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
          Edit Profile
        </Title>
        <Text size="sm" c="dimmed">
          Update your business details
        </Text>
      </Stack>

      {loading ? (
        <>
          <Skeleton height={180} radius="md" />
          <Skeleton height={220} radius="md" />
        </>
      ) : (
        <>
          <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
            <Title order={4} fw={800} mb="lg" style={{ color: '#1e293b' }}>
              Business Information
            </Title>

            <Stack gap="md">
              {saved && (
                <Alert
                  color="teal"
                  variant="light"
                  withCloseButton
                  onClose={() => setSaved(false)}
                  icon={<FaCheckCircle size={14} />}
                >
                  Profile updated successfully.
                </Alert>
              )}

              {saveError && (
                <Alert
                  color="red"
                  variant="light"
                  withCloseButton
                  onClose={() => setSaveError(null)}
                >
                  {saveError}
                </Alert>
              )}

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <TextInput
                  label="Business Name"
                  placeholder="Abin Das Auto Parts"
                  leftSection={<FaBuilding size={13} />}
                  value={values.businessName}
                  onChange={(e) => setField('businessName', e.currentTarget.value)}
                  error={errors.businessName}
                  withAsterisk
                />
                <TextInput
                  label="Phone"
                  placeholder="+91 98765 43210"
                  leftSection={<FaPhone size={13} />}
                  value={values.phone}
                  onChange={(e) => setField('phone', e.currentTarget.value)}
                  error={errors.phone}
                  withAsterisk
                />
              </SimpleGrid>

              <Group justify="flex-end" mt="sm">
                <Button variant="default" onClick={handleReset} disabled={!isDirty || saving}>
                  Reset
                </Button>
                <Button
                  color="teal"
                  leftSection={<FaSave size={13} />}
                  onClick={handleSave}
                  loading={saving}
                  disabled={!isDirty}
                >
                  Save Changes
                </Button>
              </Group>
            </Stack>
          </Paper>

          {profile && <AccountDetails profile={profile} />}
        </>
      )}
    </Stack>
  );
}
