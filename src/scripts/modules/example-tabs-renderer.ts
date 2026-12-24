import TabsRenderer, { type TExtTabsOptions } from './tabs-renderer';
import Utils, { STATE_MOD, type TCommonData, type TResponseData } from '../utils';
// @ts-ignore
import { Template } from 'twig';

export type TExampleTabsOptions = Omit<TExtTabsOptions, 'fetchData'> & {
  fetchData?: <T>(data: Record<'action' | 'id', string>) => Promise<TResponseData<{ data: T[] }>>;
};

class ExampleTabsRenderer<T extends TCommonData> extends TabsRenderer<T> {
  // @ts-ignore
  constructor(options) {
    super(options);
  }

  setPosProperty(item: HTMLElement, value: string = "50") {
    if(!item) return;

    item.style.setProperty("--pos", `${value}%`);
  }

  handleRowChangeEvent(event: InputEvent) {
    const { target } = event;
    const handler = target as HTMLInputElement;

    if(!handler) return;

    const item = handler.closest(this.itemSel);

    this.setPosProperty(item as HTMLElement, handler.value);
  }

  renderFeatureItem(str: string, tag: string = 'p'): HTMLElement {
    const featureRow = document.createElement(tag);

    featureRow.textContent = str;
    return featureRow;
  }

  renderExampleItem({ id, name, desc, introtext, img_before, img_after }: T, index: number): HTMLElement {
    const { webp_before, thumb_before } = {
      webp_before: img_before?.webp || '',
      thumb_before: img_before?.thumb || ''
    };
    const { webp_after, thumb_after } = {
      webp_after: img_after?.webp || '',
      thumb_after: img_after?.thumb || ''
    };
    const intro = introtext?.split(' ').reduce((acc, str, index) => {
      const value = index === 0 ? str : `${str[0]}.`;

      return `${acc} ${value}`;
    }, '');
    const row = Utils.parseData({
      // TODO: дополнить модель объекта
      data: {
        id,
        classMod: index === 0 ? " is-active" : "",
        webp_before,
        thumb_before,
        webp_after,
        thumb_after,
        title: "Восстановление передних зубов",
        name,
        intro,
        term: "2 визита"
      },
      tpl: this.itemRow as Template,
      rowSel: this.itemSel
    }) as HTMLElement;
    const rowContent = row?.querySelector(this.itemContentSel) as HTMLElement;

    if(desc) {
      const content = this.renderFeatureItem(desc || '');

      rowContent.append(content as HTMLElement);
    }

    return row as HTMLElement;
  }

  renderPane({ arr, pane: paneId }: { arr: T[]; pane: string; }) {
    const pane = Utils.parseData({
      data: { paneId },
      tpl: this.paneRow as Template,
      rowSel: this.tabPaneSel
    }) as HTMLElement;

    if(!pane) return;

    const itemHolder = pane?.querySelector(this.itemHolderSel);

    arr.forEach((data, index) => {
      const row = this.renderExampleItem(data, index);

      if(!row) return;

      const rangeHandler = row.querySelector(this.featureSel) as HTMLInputElement;

      rangeHandler.addEventListener('input', this.handleRowChangeEvent.bind(this));
      this.setPosProperty(row);

      itemHolder?.append(row);
    });

    this.tabsHolder?.append(pane);
    this.setPanesList(pane);

    if(this.handlePane) this.handlePane(pane);
  };
}

export default ExampleTabsRenderer;
