// Copyright (C) 2020-2022 Intel Corporation
//
// SPDX-License-Identifier: MIT

import React from 'react';
import { useSelector } from 'react-redux';
import Popover from 'antd/lib/popover';
import Icon from '@ant-design/icons';

import { Canvas } from 'cvat-canvas-wrapper';
import { PointIcon } from 'icons';
import { ShapeType } from 'cvat-core-wrapper';
import { CombinedState } from 'reducers';
import GlobalHotKeys from 'utils/mousetrap-react';
import { ShortcutScope } from 'utils/enums';
import { registerComponentShortcuts } from 'actions/shortcuts-actions';
import { subKeyMap } from 'utils/component-subkeymap';
import CVATTooltip from 'components/common/cvat-tooltip';

import DrawShapePopoverContainer from 'containers/annotation-page/standard-workspace/controls-side-bar/draw-shape-popover';
import withVisibilityHandling from './handle-popover-visibility';

export interface Props {
    canvasInstance: Canvas;
    isDrawing: boolean;
    disabled?: boolean;
}

const componentShortcuts = {
    ACTIVATE_DRAW_POINTS: {
        name: 'Draw points',
        description: 'Activate points drawing tool',
        sequences: ['x'],
        scope: ShortcutScope.STANDARD_WORKSPACE_CONTROLS,
    },
};

registerComponentShortcuts(componentShortcuts);

const CustomPopover = withVisibilityHandling(Popover, 'draw-points');
function DrawPointsControl(props: Props): JSX.Element {
    const { canvasInstance, isDrawing, disabled } = props;

    const { activeLabelID, activeNumOfPoints } = useSelector(
        (state: CombinedState) => state.annotation.drawing,
    );
    const { keyMap, normalizedKeyMap } = useSelector((state: CombinedState) => state.shortcuts);

    const handlers: Record<keyof typeof componentShortcuts, (event?: KeyboardEvent) => void> = {
        ACTIVATE_DRAW_POINTS: (event?: KeyboardEvent) => {
            if (event) event.preventDefault();
            if (isDrawing) {
                canvasInstance.draw({ enabled: false });
            } else if (!disabled && activeLabelID !== null) {
                canvasInstance.draw({
                    enabled: true,
                    shapeType: ShapeType.POINTS,
                    numberOfPoints: activeNumOfPoints,
                    crosshair: false,
                });
            }
        },
    };

    const dynamicPopoverProps = isDrawing ? {
        overlayStyle: {
            display: 'none',
        },
    } : {};

    const dynamicIconProps = isDrawing ? {
        className: 'cvat-draw-points-control cvat-active-canvas-control',
        onClick: (): void => {
            canvasInstance.draw({ enabled: false });
        },
    } : {
        className: 'cvat-draw-points-control',
    };

    return disabled ? (
        <Icon className='cvat-draw-points-control cvat-disabled-canvas-control' component={PointIcon} />
    ) : (
        <>
            <GlobalHotKeys
                keyMap={subKeyMap(componentShortcuts, keyMap)}
                handlers={handlers}
            />
            <CustomPopover
                {...dynamicPopoverProps}
                overlayClassName='cvat-draw-shape-popover'
                placement='right'
                content={<DrawShapePopoverContainer shapeType={ShapeType.POINTS} />}
            >
                <CVATTooltip title={`Draw points ${normalizedKeyMap.ACTIVATE_DRAW_POINTS}`} placement='right'>
                    <Icon {...dynamicIconProps} component={PointIcon} />
                </CVATTooltip>
            </CustomPopover>
        </>
    );
}

export default React.memo(DrawPointsControl);
