import { STATE_MOD } from '../utils/constants';
import type { TSectionOptions } from '../utils/types';

type TSectionBg = { item: HTMLElement | null; idx: number };

class Section {
  classMod: string = STATE_MOD.visible;
  sectionsList: HTMLElement[] = [];
  sectionsBgList: TSectionBg[] = [];
  activeSectionsList: HTMLElement[] = [];

  constructor(options: TSectionOptions) {
    this.init(options);
  }

  init(options: TSectionOptions) {
    const { sel } = options;

    this.sectionsList = Array.from(document.querySelectorAll(sel));

    if (!this.sectionsList.length) {
      return;
    }

    this.sectionsBgList = this.sectionsList.map((section, index) => ({
      item: section.querySelector('.js-section-bg'),
      idx: index
    }));

    this.bindEvents();
  }

  setActiveSection(item: HTMLElement) {
    item.classList.add(this.classMod);
    this.activeSectionsList = [...this.activeSectionsList, item];

    if(this.sectionsList.length === this.activeSectionsList.length) {
      window.removeEventListener('scroll', (this.handleSectionsList as EventListener).bind(this));
    }
  }

  handleSection(item: HTMLElement) {
    const { top, bottom } = item.getBoundingClientRect() as DOMRect;
    const isLastItem = this.sectionsList.indexOf(item) === this.sectionsList.length - 1;
    const isPageBottom = Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight;

    if ((top <= window.innerHeight / 2 && bottom >= 0) || (isLastItem && isPageBottom)) {
      this.setActiveSection(item);
    }
  }

  handleBgSection({ item, idx }: TSectionBg) {
    if(!item) return;

    const section = this.sectionsList[idx];
    const { bottom, top, height } = section.getBoundingClientRect();
    const H = window.innerHeight;

    if (bottom > 0 && top < H) section.style.setProperty("--py", ((top + height / 2 - H / 2) * -0.12).toFixed(1) + "px");
  }

  handleSectionsList() {
    this.sectionsList.forEach(item => this.handleSection(item));
    this.sectionsBgList.forEach(item => this.handleBgSection(item));
  }

  bindEvents() {
    const onScroll = () => {
      window.requestAnimationFrame(this.handleSectionsList.bind(this));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  }
}

export default Section;
