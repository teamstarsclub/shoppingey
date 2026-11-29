import React from 'react';
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOTS,
  getAdSlotByNumber,
  type AdPlacementId,
  type AdSlotNumber,
} from '../config/adsense';
import { AdContainer } from './AdContainer';

export interface AdSlotProps {
  placement?: AdPlacementId;
  slotNumber?: AdSlotNumber;
  routeKey?: string;
  className?: string;
  fallback?: React.ReactNode;
}

export const AdSlot: React.FC<AdSlotProps> = ({
  placement,
  slotNumber,
  routeKey = '',
  className = '',
  fallback,
}) => {
  const config =
    slotNumber !== undefined
      ? getAdSlotByNumber(slotNumber)
      : placement
        ? ADSENSE_SLOTS[placement]
        : getAdSlotByNumber(1);

  return (
    <AdContainer
      adClient={config.adClient ?? ADSENSE_CLIENT_ID}
      adSlot={config.slotId}
      slotNumber={config.slotNumber}
      adFormat={config.format}
      adLayout={config.layout}
      adLayoutKey={config.layoutKey}
      fullWidthResponsive={config.fullWidthResponsive}
      insStyle={config.insStyle}
      label={config.label}
      minHeightClass={config.minHeightClass}
      placement={config.placement}
      routeKey={routeKey}
      isConfigured={config.isConfigured}
      fallback={fallback}
      className={[config.shellClassName, className].filter(Boolean).join(' ')}
    />
  );
};
