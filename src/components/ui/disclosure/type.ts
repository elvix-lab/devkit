import React from 'react';

export interface DisclosureProps {
  title?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  children: React.ReactNode;
  className?: string;
  buttonClassName?: string;
  panelClassName?: string;
  triggerLabel?: string;
  triggerIcon?: React.ReactNode;
}
