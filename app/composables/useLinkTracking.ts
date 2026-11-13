export const useLinkTracking = (type: 'contact' | 'social') => {
  const { $posthog } = useNuxtApp();

  return (event: MouseEvent) => {
    const link = event.currentTarget as HTMLAnchorElement;
    const href = link.getAttribute('href');
    if (!href || !/^(https?:|mailto:|tel:)/i.test(href)) return;

    $posthog?.()?.capture(
      `${type}_link_${event.type === 'contextmenu' ? 'right_clicked' : 'clicked'}`,
      {
        href,
        label: link.getAttribute('aria-label') || link.textContent?.trim(),
        mouse_button: event.button,
      },
      { transport: 'sendBeacon', send_instantly: true },
    );
  };
};
