'use client';

import { Checkbox, Radio, Stepper } from '@mantine/core';
import { Button, DetailItem, Icon, Surface, Table } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CustomerOrder } from '@/features/order/types/order.types';
import type { useReturnWizard } from './useReturnWizard';
import styles from './ReturnWizard.module.scss';

const text = UI_TEXT.account.orders.returnWizard;

export interface ReturnWizardProps {
    order: CustomerOrder;
    wizard: ReturnType<typeof useReturnWizard>;
}

/** Full-tab 5-step return wizard (steps 0–3 forms + step 4 success). */
export function ReturnWizard({ order, wizard }: ReturnWizardProps) {
    // Legacy stored `order.id || order.orderId` (possibly undefined) in the
    // selected-products array; '' normalises the undefined case with the same
    // observable toggle behavior.
    const returnProductId = order.id || order.orderId || '';
    const orderIdText = order.id || order.orderId || text.orderNumberFallback;
    const orderDateText = order.date || text.dateFallback;

    return (
        <div className={styles.root}>
            <h2 className={styles.title}>{text.title}</h2>

            <Surface withBorder padding="lg" radius="lg" className={styles.card}>
                <Stepper
                    active={wizard.returnStep}
                    onStepClick={wizard.setReturnStep}
                    allowNextStepsSelect={false}
                    size="sm"
                    classNames={{
                        root: styles.stepper,
                        stepIcon: styles.stepIcon,
                        stepCompletedIcon: styles.stepCompletedIcon,
                        stepLabel: styles.stepLabel,
                        separator: styles.stepSeparator,
                    }}
                >
                    <Stepper.Step label={text.steps[0]} icon={<Icon name="user" size="sm" />} />
                    <Stepper.Step label={text.steps[1]} icon={<Icon name="undo" size="sm" />} />
                    <Stepper.Step label={text.steps[2]} icon={<Icon name="wallet" size="sm" />} />
                    <Stepper.Step label={text.steps[3]} icon={<Icon name="upload" size="sm" />} />
                </Stepper>

                <hr className={styles.divider} />

                {wizard.returnStep === 0 && (
                    <div className={styles.stepStack}>
                        <p className={styles.prompt}>{text.selectProducts.prompt}</p>
                        <Table ariaLabel={text.selectProducts.prompt}>
                            <thead>
                                <tr>
                                    <th className={styles.checkCol}>
                                        <Checkbox disabled classNames={{ input: styles.checkboxInput }} />
                                    </th>
                                    <th>{text.selectProducts.table.product}</th>
                                    <th>{text.selectProducts.table.orderNumber}</th>
                                    <th>{text.selectProducts.table.returnTerm}</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>
                                        <Checkbox
                                            checked={wizard.selectedProducts.includes(returnProductId)}
                                            onChange={(e) => e.target.checked
                                                ? wizard.setSelectedProducts([returnProductId])
                                                : wizard.setSelectedProducts([])}
                                            classNames={{ input: styles.checkboxInput }}
                                        />
                                    </td>
                                    <td>
                                        <span className={styles.productCell}>
                                            <span className={styles.thumb} aria-hidden />
                                            <span className={styles.productName}>{order.title || text.productFallback}</span>
                                        </span>
                                    </td>
                                    <td>{orderIdText}</td>
                                    <td>{orderDateText}</td>
                                </tr>
                            </tbody>
                        </Table>
                    </div>
                )}

                {wizard.returnStep === 1 && (
                    <div className={styles.stepStack}>
                        <p className={styles.prompt}>
                            {text.reason.promptPrefix} {order.orderStatus === 'COMPLETED' ? text.reason.promptReturn : text.reason.promptRefund}
                        </p>
                        <p className={styles.helper}>{text.reason.helper}</p>

                        <div className={styles.productBanner}>
                            <span className={styles.thumb} aria-hidden />
                            <span className={styles.productName}>{order.title || text.productFallback}</span>
                            <span className={styles.productMeta}>{order.id || order.orderId} | {orderDateText}</span>
                        </div>

                        <div className={styles.reasonColumns}>
                            <Radio.Group
                                label={text.reason.conditionLabel}
                                value={wizard.condition}
                                onChange={wizard.setCondition}
                                classNames={{ label: styles.groupLabel }}
                            >
                                <div className={styles.optionStack}>
                                    {text.reason.conditionOptions.map((opt) => (
                                        <Radio
                                            key={opt.value}
                                            value={opt.value}
                                            label={opt.label}
                                            classNames={{
                                                root: styles.optionRoot,
                                                radio: styles.radioInput,
                                                label: styles.optionLabel,
                                            }}
                                        />
                                    ))}
                                </div>
                            </Radio.Group>

                            <Checkbox.Group
                                label={text.reason.reasonLabel}
                                value={wizard.reason}
                                onChange={wizard.setReason}
                                classNames={{ label: styles.groupLabel }}
                            >
                                <div className={styles.optionStack}>
                                    {text.reason.reasonOptions.map((opt) => (
                                        <Checkbox
                                            key={opt.value}
                                            value={opt.value}
                                            label={opt.label}
                                            classNames={{
                                                root: styles.optionRoot,
                                                input: styles.checkboxInput,
                                                label: styles.optionLabel,
                                            }}
                                        />
                                    ))}
                                </div>
                            </Checkbox.Group>
                        </div>
                    </div>
                )}

                {wizard.returnStep === 2 && (
                    <div className={styles.stepStack}>
                        <p className={styles.prompt}>{text.payment.prompt}</p>

                        <div className={styles.paymentStack}>
                            {text.payment.options.map((opt) => (
                                <Surface
                                    key={opt.value}
                                    withBorder
                                    padding="md"
                                    radius="lg"
                                    className={styles.paymentOption}
                                    data-selected={wizard.paymentMethod === opt.value || undefined}
                                    onClick={() => wizard.setPaymentMethod(opt.value)}
                                >
                                    <Radio
                                        checked={wizard.paymentMethod === opt.value}
                                        onChange={() => {}}
                                        classNames={{ radio: styles.radioInput }}
                                    />
                                    <span className={styles.paymentText}>
                                        <span className={styles.paymentLabel}>{opt.label}</span>
                                        <span className={styles.paymentDesc}>{opt.desc}</span>
                                    </span>
                                </Surface>
                            ))}
                        </div>
                    </div>
                )}

                {wizard.returnStep === 3 && (
                    <div className={styles.stepStack}>
                        <p className={styles.prompt}>{text.review.prompt}</p>

                        <div className={styles.productBanner}>
                            <span className={styles.thumb} aria-hidden />
                            <span className={styles.productName}>{order.title || text.productFallback}</span>
                            <span className={styles.productMeta}>{order.id || order.orderId} | {orderDateText}</span>
                        </div>

                        <div className={styles.reviewList}>
                            <DetailItem label={text.review.conditionLabel} value={wizard.condition || text.review.conditionFallback} />
                            <DetailItem label={text.review.reasonLabel} value={wizard.reason.join(', ') || text.review.reasonFallback} />
                            <DetailItem label={text.review.shippingLabel} value={text.review.shippingValue} />
                            <DetailItem label={text.review.paymentLabel} value={wizard.paymentMethod} />
                        </div>
                    </div>
                )}

                {wizard.returnStep === 4 && (
                    <div className={styles.successStack}>
                        <span className={styles.successIcon}>
                            <Icon name="check" size="lg" />
                        </span>
                        <p className={styles.successTitle}>{text.success.title}</p>
                        <p className={styles.successBody}>{text.success.body}</p>
                        <Button variant="primary" onClick={wizard.finish}>
                            {text.success.trackCta}
                        </Button>
                    </div>
                )}

                {wizard.returnStep < 4 && (
                    <div className={styles.footer}>
                        <Button variant="secondary" onClick={wizard.goPrevious}>
                            {text.previous}
                        </Button>
                        <Button variant="primary" onClick={wizard.goNext}>
                            {wizard.returnStep === 3 ? text.submit : text.next}
                        </Button>
                    </div>
                )}
            </Surface>
        </div>
    );
}
