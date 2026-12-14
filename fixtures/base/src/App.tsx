import type { ReactNode } from 'react';

import { ComboBox } from './ComboBox';
import { CustomizedDemo } from './CustomizedDemo';
import { FRAMEWORKS, MANY_ITEMS } from './items';

/**
 * The state gallery: the ComboBox in every state the spec describes.
 * The checks find each case by its `data-case` attribute.
 */
export function App() {
  return (
    <main className="gallery">
      <h1>ComboBox</h1>

      <Case name="medium">
        <ComboBox
          label="Framework"
          placeholder="Choose a framework"
          description="Used for new projects."
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="small">
        <ComboBox
          size="small"
          label="Framework"
          placeholder="Choose a framework"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="selected">
        <ComboBox
          label="Framework"
          defaultSelectedKey="svelte"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="invalid">
        <ComboBox
          label="Framework"
          placeholder="Choose a framework"
          isInvalid
          errorMessage="Pick a framework from the list."
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="disabled">
        <ComboBox
          label="Framework"
          placeholder="Choose a framework"
          isDisabled
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="disabled-invalid">
        <ComboBox
          label="Framework"
          placeholder="Choose a framework"
          isDisabled
          isInvalid
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="disabled-option">
        <ComboBox
          label="Framework"
          placeholder="Choose a framework"
          disabledKeys={['angular']}
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="small-selected">
        <ComboBox
          size="small"
          label="Framework"
          defaultSelectedKey="svelte"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="many-items">
        <ComboBox
          label="Item"
          placeholder="Choose an item"
          items={MANY_ITEMS}
        />
      </Case>

      <h1>Customized ComboBox</h1>

      <Case name="custom-400" box={400}>
        <CustomizedDemo
          label="Framework"
          placeholder="Choose a framework"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="custom-560" box={560}>
        <CustomizedDemo
          label="Framework"
          placeholder="Choose a framework"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="custom-720" box={720}>
        <CustomizedDemo
          label="Framework"
          placeholder="Choose a framework"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="custom-selected" box={560}>
        <CustomizedDemo
          label="Framework"
          defaultSelectedKey="svelte"
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="custom-invalid" box={560}>
        <CustomizedDemo
          label="Framework"
          placeholder="Choose a framework"
          isInvalid
          items={FRAMEWORKS}
        />
      </Case>
      <Case name="custom-disabled" box={560}>
        <CustomizedDemo
          label="Framework"
          placeholder="Choose a framework"
          isDisabled
          items={FRAMEWORKS}
        />
      </Case>

      <h1>Near the bottom of the page</h1>

      <Case name="flip">
        <ComboBox
          label="Framework"
          placeholder="Choose a framework"
          items={FRAMEWORKS}
        />
      </Case>
    </main>
  );
}

function Case({
  name,
  box,
  children,
}: {
  name: string;
  box?: 400 | 560 | 720;
  children: ReactNode;
}) {
  return (
    <section className="case" data-case={name}>
      <h2>{name}</h2>
      {box ? <div className={`box box-${box}`}>{children}</div> : children}
    </section>
  );
}
