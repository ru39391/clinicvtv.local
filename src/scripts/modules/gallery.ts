import Utils, { apiHandler } from '../utils';
import { handleCarousel, slidesConfig } from './slides';
// @ts-ignore
import { Template } from 'twig';

type TPictureItemData = Record<"name" | "url" | "size_formatted" | "updatedAt" | "ext", string> & Record<"size" | "date" | "width" | "height", number> & { pics: Record<"webp" | "thumb", string> };

const renderPicItem = (
  data: TPictureItemData["pics"],
  rowTpl: Template,
  index: number
): HTMLElement => Utils.parseData(
  {
    data: {...data, idx: index},
    tpl: rowTpl,
    rowSel: '.js-gallery-item'
  }) as HTMLElement;

const renderPicsList = (
  arr: TPictureItemData[],
  wrapperTpl?: Template,
  rowTpl?: Template
): HTMLElement | null => {
  if(!wrapperTpl || !rowTpl) {
    return null;
  }

  const section = Utils.parseData({
    data: {},
    tpl: wrapperTpl,
    rowSel: '.js-gallery-section'
  }) as HTMLElement;

  if(!section) return null;

  const carouselWrapper = section?.querySelector('.js-carousel-wrapper');

  arr.forEach((data, index) => {
    const row = renderPicItem(data.pics, rowTpl, index);

    if(!row) return;

    row.addEventListener("pointermove", (e) => {
      const r = row.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;

      row.style.setProperty("--ry", ((x - 0.5) * 16).toFixed(2) + "deg");
      row.style.setProperty("--rx", ((0.5 - y) * 16).toFixed(2) + "deg");
      row.style.setProperty("--mx", x * 100 + "%");
      row.style.setProperty("--my", y * 100 + "%");
    });

    row.addEventListener("pointerleave", () => {
      row.style.setProperty("--rx", "0deg");
      row.style.setProperty("--ry", "0deg");
    });

    carouselWrapper?.append(row);
  });

  return section as HTMLElement;
}

export const initGallery = async () => {
  const galleryWrapper = document.querySelector('.js-gallery-wrapper');

  if(!galleryWrapper) {
    return;
  }

  const [{ data: { data } }, wrapperTpl, rowTpl] = await Promise.all(
    [
      apiHandler.fetch<{ data: TPictureItemData[] }>('/pictures?all=1&thumbs=1&dir=images/gallery&sortby=name&sortdir=ASC'),
      Utils.fetchTemplateData('gallery-carousel-wrapper'),
      Utils.fetchTemplateData('gallery-carousel-item')
    ]
  );

  const gallerySection = renderPicsList(data, wrapperTpl, rowTpl);

  galleryWrapper.append(gallerySection || '');

  const carousel = galleryWrapper.querySelector(slidesConfig.carouselSel);

  if(carousel) handleCarousel(slidesConfig.carouselSel);
};
