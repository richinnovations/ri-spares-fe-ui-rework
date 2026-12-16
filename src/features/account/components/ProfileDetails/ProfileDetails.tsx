'use client';

import { Button, GearLoader, Icon, PasswordInput, Select, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useProfileDetails, type ProfileView } from './useProfileDetails';
import styles from './ProfileDetails.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.account.profile;

const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));
const COUNTRY_OPTIONS = toOptions(text.edit.countries);
const STATE_OPTIONS = toOptions(text.edit.states);
const CITY_OPTIONS = toOptions(text.edit.cities);

export interface ProfileDetailsProps {
    defaultView?: ProfileView;
}

export default function ProfileDetails({ defaultView = 'edit' }: ProfileDetailsProps) {
    const { locale } = useStoreLocale();
    const text = locale === 'ar' ? {
        ...UI_TEXT.account.profile,
        view: { ...UI_TEXT.account.profile.view, title: 'الملف الشخصي', nameLabel: 'الاسم', mobileLabel: 'رقم الجوال', emailLabel: 'البريد الإلكتروني', dobLabel: 'تاريخ الميلاد', genderLabel: 'الجنس', altMobileLabel: 'رقم جوال بديل', nameFallback: 'الاسم الكامل', mobileFallback: 'رقم الجوال', emailFallback: 'البريد الإلكتروني', notAdded: 'لم تتم الإضافة', addCta: 'إضافة بيانات الملف الشخصي' },
        password: { title: 'إعادة تعيين كلمة المرور', cardTitle: 'تغيير كلمة المرور', oldLabel: 'كلمة المرور القديمة', newLabel: 'كلمة المرور الجديدة', confirmLabel: 'تأكيد كلمة المرور الجديدة', updateCta: 'تحديث كلمة المرور', backCta: 'العودة للملف الشخصي' },
        edit: { ...UI_TEXT.account.profile.edit, title: 'تعديل الملف الشخصي', changePasswordCta: 'تغيير كلمة المرور', userNameLabel: 'اسم المستخدم', emailLabel: 'البريد الإلكتروني', phoneLabel: 'رقم الهاتف', faxLabel: 'الفاكس', countryLabel: 'اختر الدولة', stateLabel: 'اختر المنطقة', cityLabel: 'اختر المدينة', codeLabel: 'الرمز', addressLabel: 'العنوان', statePlaceholder: 'المنطقة', cityPlaceholder: 'المدينة', addressPlaceholder: 'العنوان', submitCta: 'تحديث بيانات الملف', uploadCta: 'رفع صورة' },
    } : UI_TEXT.account.profile;
    const {
        view, setView, profile, setProfile, loading, submitting, handleSubmit,
        stateSelection, setStateSelection, citySelection, setCitySelection,
    } = useProfileDetails(defaultView);

    if (loading) {
        return (
            <div className={styles.loading}>
                <GearLoader />
            </div>
        );
    }

    if (view === 'profile') {
        return (
            <div className={styles.root}>
                <h2 className={styles.title}>{text.view.title}</h2>
                <div className={styles.viewFields}>
                    <TextInput label={text.view.nameLabel} value={profile.fullName || text.view.nameFallback} disabled />
                    <TextInput label={text.view.mobileLabel} value={profile.phone || text.view.mobileFallback} disabled />
                    <TextInput label={text.view.emailLabel} value={profile.email || text.view.emailFallback} disabled />
                    <TextInput label={text.view.dobLabel} value={text.view.notAdded} disabled />
                    <TextInput label={text.view.genderLabel} value={text.view.notAdded} disabled />
                    <TextInput label={text.view.altMobileLabel} value={text.view.notAdded} disabled />
                    <Button variant="primary" fullWidth>{text.view.addCta}</Button>
                </div>
            </div>
        );
    }

    if (view === 'password') {
        return (
            <div className={styles.root}>
                <h2 className={styles.title}>{text.password.title}</h2>
                <div className={styles.passwordCard}>
                    <div className={styles.passwordBanner}>{text.password.cardTitle}</div>
                    <PasswordInput label={text.password.oldLabel} placeholder={text.password.oldLabel} />
                    <PasswordInput label={text.password.newLabel} placeholder={text.password.newLabel} />
                    <PasswordInput label={text.password.confirmLabel} placeholder={text.password.confirmLabel} />
                    <Button variant="primary" fullWidth>{text.password.updateCta}</Button>
                    <Button variant="secondary" fullWidth onClick={() => setView('edit')}>
                        {text.password.backCta}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <h2 className={styles.title}>{text.edit.title}</h2>
                <Button variant="secondary" leftIcon="lock" onClick={() => setView('password')}>
                    {text.edit.changePasswordCta}
                </Button>
            </header>

            <div className={styles.editLayout}>
                <div className={styles.formGrid}>
                    <TextInput
                        label={text.edit.userNameLabel}
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    />
                    <TextInput
                        label={text.edit.emailLabel}
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />
                    <TextInput
                        label={text.edit.phoneLabel}
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                    <TextInput
                        label={text.edit.faxLabel}
                        value={profile.fax}
                        onChange={(e) => setProfile({ ...profile, fax: e.target.value })}
                    />
                    <div className={styles.field}>
                        <span className={styles.fieldLabel}>{text.edit.countryLabel}</span>
                        <Select
                            options={COUNTRY_OPTIONS}
                            value={profile.country}
                            onChange={(val) => setProfile({ ...profile, country: val || '' })}
                            block
                            ariaLabel={text.edit.countryLabel}
                        />
                    </div>
                    <div className={styles.field}>
                        <span className={styles.fieldLabel}>{text.edit.stateLabel}</span>
                        <Select
                            options={STATE_OPTIONS}
                            value={stateSelection}
                            onChange={setStateSelection}
                            placeholder={text.edit.statePlaceholder}
                            block
                            ariaLabel={text.edit.stateLabel}
                        />
                    </div>
                    <div className={styles.field}>
                        <span className={styles.fieldLabel}>{text.edit.cityLabel}</span>
                        <Select
                            options={CITY_OPTIONS}
                            value={citySelection}
                            onChange={setCitySelection}
                            placeholder={text.edit.cityPlaceholder}
                            block
                            ariaLabel={text.edit.cityLabel}
                        />
                    </div>
                    <TextInput
                        label={text.edit.codeLabel}
                        placeholder={text.edit.codePlaceholder}
                        value={profile.code}
                        onChange={(e) => setProfile({ ...profile, code: e.target.value })}
                    />
                    <label className={`${styles.field} ${styles.fieldWide}`}>
                        <span className={styles.fieldLabel}>{text.edit.addressLabel}</span>
                        <textarea
                            className={styles.textarea}
                            placeholder={text.edit.addressPlaceholder}
                            value={profile.address}
                            rows={3}
                            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                        />
                    </label>
                    <div className={styles.fieldWide}>
                        <Button variant="primary" fullWidth onClick={handleSubmit} loading={submitting}>
                            {text.edit.submitCta}
                        </Button>
                    </div>
                </div>

                <div className={styles.avatarCol}>
                    <span className={styles.avatar}>
                        <Icon name="user" size="lg" />
                    </span>
                    <Button variant="secondary">{text.edit.uploadCta}</Button>
                </div>
            </div>
        </div>
    );
}
