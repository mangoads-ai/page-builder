import { DevicesProvider, SelectorsProvider, StylesProvider, TraitsProvider, LayersProvider, BlocksProvider, PagesProvider } from '@grapesjs/react';
import { mdiBrush, mdiCog, mdiLayers, mdiViewGridPlus, mdiTextBoxMultiple } from '@mdi/js';
import Icon from '@mdi/react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useState } from 'react';
import { MAIN_BORDER_COLOR, ICON_SIZES, cx } from '../common';
import CustomAssetManager from './CustomAssetManager';
import CustomBlockManager from './CustomBlockManager';
import CustomLayerManager from './CustomLayerManager';
import CustomPageManager from './CustomPageManager';
import CustomSelectorManager from './CustomSelectorManager';
import CustomStyleManager from './CustomStyleManager';
import CustomTraitManager from './CustomTraitManager';

const defaultTabProps = {
  className: '!min-w-0'
};

export default function RightSidebar({ className }: React.HTMLAttributes<HTMLDivElement>) {
  const [selectedTab, setSelectedTab] = useState(0);

  return (
    <div className={cx('gjs-right-sidebar flex flex-col', className)}>
      <Tabs value={selectedTab} onChange={(_, v) => setSelectedTab(v)} variant="fullWidth">
        <Tab {...defaultTabProps} label={<Icon size={ICON_SIZES.sidebar} path={mdiBrush} />} />
        <Tab {...defaultTabProps} label={<Icon size={ICON_SIZES.sidebar} path={mdiCog} />} />
        <Tab {...defaultTabProps} label={<Icon size={ICON_SIZES.sidebar} path={mdiLayers} />} />
        <Tab {...defaultTabProps} label={<Icon size={ICON_SIZES.sidebar} path={mdiViewGridPlus} />} />
        <Tab {...defaultTabProps} label={<Icon size={ICON_SIZES.sidebar} path={mdiTextBoxMultiple} />} />
      </Tabs>
      <div className={cx('overflow-y-auto flex-grow border-t', MAIN_BORDER_COLOR)}>
        {selectedTab === 0 && (
          <>
            <SelectorsProvider>{props => <CustomSelectorManager {...props} />}</SelectorsProvider>
            <StylesProvider>{props => <CustomStyleManager {...props} />}</StylesProvider>
          </>
        )}
        {selectedTab === 1 && <TraitsProvider>{props => <CustomTraitManager {...props} />}</TraitsProvider>}
        {selectedTab === 2 && <LayersProvider>{props => <CustomLayerManager {...props} />}</LayersProvider>}
        {selectedTab === 3 && <BlocksProvider>{props => <CustomBlockManager {...props} />}</BlocksProvider>}
        {selectedTab === 4 && <PagesProvider>{props => <CustomPageManager {...props} />}</PagesProvider>}
      </div>
    </div>
  );
}