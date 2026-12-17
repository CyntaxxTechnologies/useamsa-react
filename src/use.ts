/* eslint-disable @typescript-eslint/ban-ts-comment */
import { useState } from 'react';
import useAmsaScript from './script';
import type { AmsaConfig, AmsaConnectParams, AmsaContext, AvailabilityResult, CallEvents, OpenCallParams } from './types';

export default function useAmsa(amsaConfig: AmsaConfig): AmsaContext {
    const [isOpen, setIsOpen] = useState(false);
    const [isAmsaScriptLoading, setIsAmsaScriptLoading] = useState(false);
    const [close, setClose] = useState<() => void>();

    async function openCall(data: OpenCallParams, events?: CallEvents): Promise<void> {
        if (isAmsaScriptLoading) return;

        // @ts-ignore
        if (!window.AmsaConnect) {
            setIsAmsaScriptLoading(true);

            await useAmsaScript({ ...amsaConfig.retry });

            setIsAmsaScriptLoading(false);
        }

        const params: AmsaConnectParams = {
            publicKey: amsaConfig.publicKey,
            params: data,
            events
        }

        // @ts-ignore
        setClose(window.AmsaConnect(params));

        setIsOpen(true);
    }

    function closeCall(): void {
        setIsOpen(false);
        if (close) close();
    }

    async function getAvailability(): Promise<AvailabilityResult> {
        const response = await fetch("https://cloud.useamsa.com/api/v1/business/availability", {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${amsaConfig.publicKey}`, 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const result = await response.json();

        return { isAvailable: result.data.isOpen, waitTimeInSeconds: result.data.waitTimeInSeconds };
    }

    return { isOpen, openCall, closeCall, getAvailability };
}