import { AssetsResultProps } from '@grapesjs/react';
import { mdiClose } from '@mdi/js';
import Icon from '@mdi/react';
import { BTN_CLS, MAIN_BORDER_COLOR, ICON_SIZES, cx } from '../common';

export default function CustomAssetManager({ assets, select, close }: Omit<AssetsResultProps, 'Container'>) {
  const remove = (asset: any) => {
    asset.remove();
  };

  return (
    <div className="gjs-custom-asset-manager p-2 grid grid-cols-4 gap-2 max-w-[300px]">
      <div
        className={cx(
          'relative border-2 border-dashed rounded flex items-center justify-center cursor-pointer group',
          MAIN_BORDER_COLOR
        )}
        onClick={close}
      >
        <div className="text-4xl">+</div>
      </div>
      {assets.map(asset => (
        <div
          key={asset.getId()}
          className={cx('relative rounded overflow-hidden border group', MAIN_BORDER_COLOR)}
          style={{ aspectRatio: '1' }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${asset.getSrc()}")` }}
          />
          <div className="flex flex-col items-center justify-end absolute top-0 left-0 w-full h-full p-5 bg-zinc-700/75 group-hover:opacity-100 opacity-0 transition-opacity">
            <button type="button" className={BTN_CLS} onClick={() => select(asset, true)}>
              Select
            </button>
            <button type="button" className="absolute top-2 right-2" onClick={() => remove(asset)}>
              <Icon size={ICON_SIZES.property} path={mdiClose} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}