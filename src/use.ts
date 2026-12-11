/* eslint-disable @typescript-eslint/ban-ts-comment */
import { useState } from 'react';
import useAmsaScript from './script';
import type { AmsaConfig, AmsaConnectParams, AmsaContext, AvailabilityResult, OpenCallEvents, OpenCallParams } from './types';

export default function useAmsa(amsaConfig: AmsaConfig): AmsaContext {
    const [isOpen, setIsOpen] = useState(false);
    const [isAmsaScriptLoading, setIsAmsaScriptLoading] = useState(false);

    async function openCall(data: OpenCallParams, events?: OpenCallEvents): Promise<void> {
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
        window.AmsaConnect(params);

        setIsOpen(true);
    }

    async function closeCall(): Promise<void> {
        setIsOpen(false);

        document.getElementsByName('connect').forEach(item => {
            item.setAttribute('style', 'position:fixed;top:0;left:0;z-index:-1;border:none;opacity:0;pointer-events:none;width:100%;height:100%;');
            item.setAttribute('id', 'flwpugpaidid');
            item.setAttribute('src', 'https://connect.useamsa.com');
            document.body.style.overflow = '';
        });
    }

    async function getAvailability(): Promise<AvailabilityResult> {
        return { waitTimeInMinutes: 60 }
    }

    return { isOpen, openCall, closeCall, getAvailability };
}