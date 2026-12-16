'use client';

// Return-wizard state machine, lifted VERBATIM from the legacy OrdersList
// component. Five steps: 0–3 are the form steps rendered under the Stepper,
// step 4 is the success screen. Transitions are exactly the legacy ones:
//   - Next / Submit:  setReturnStep(p => p + 1)   (Submit is step 3 → 4)
//   - Previous:       closes the wizard on step 0, otherwise p - 1
//   - Track Return status (step 4): closes the wizard and resets to step 0
// No API call is made — the legacy wizard never submitted a payload.
//
// NOTE: this hook is invoked by OrdersList (not by ReturnWizard) so the
// selections persist across close/reopen, exactly as in the legacy
// single-component implementation.

import { useState } from 'react';

export interface UseReturnWizardArgs {
    /** Clears the return-view selection (legacy: setSelectedOrderForReturn(null)). */
    onClose: () => void;
}

export function useReturnWizard({ onClose }: UseReturnWizardArgs) {
    const [returnStep, setReturnStep] = useState<number>(0);
    const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
    const [condition, setCondition] = useState<string>('');
    const [reason, setReason] = useState<string[]>([]);
    const [paymentMethod, setPaymentMethod] = useState<string>('voucher');

    const goPrevious = () => (returnStep === 0 ? onClose() : setReturnStep((p) => p - 1));
    const goNext = () => setReturnStep((p) => p + 1);
    const finish = () => {
        onClose();
        setReturnStep(0);
    };

    return {
        returnStep,
        setReturnStep,
        selectedProducts,
        setSelectedProducts,
        condition,
        setCondition,
        reason,
        setReason,
        paymentMethod,
        setPaymentMethod,
        goPrevious,
        goNext,
        finish,
    };
}
