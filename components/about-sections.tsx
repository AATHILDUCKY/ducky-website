import { createElement, Fragment } from 'react';
import sections from '@/content/about-layout.json';
/** Original public About layout, stored locally as sanitized static content. */
export function AboutSections() {
  return (
    <>
      {sections.map((section, index) => {
        const {
          class: classes,
          style,
          ...attributes
        } = section.attributes as Record<string, unknown>;
        return (
          <Fragment key={index}>
            {createElement(section.tag, {
              ...attributes,
              className: Array.isArray(classes) ? classes.join(' ') : classes,
              dangerouslySetInnerHTML: { __html: section.html },
            })}
          </Fragment>
        );
      })}
    </>
  );
}
