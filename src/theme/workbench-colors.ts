/**
 * Mapeador puro de colores del Workbench, interaccion del editor, diffs,
 * diagnosticos y terminal integrada de VS Code a partir de SemanticPalette.
 */

import { applyOpacity, type SemanticPalette } from '../palette/semantic-palette.js';
import type { WorkbenchColors } from './theme-document.js';

const OPACITY_TRANSPARENT = 0;
const OPACITY_SUBTLE_TINT = 0.08;
const OPACITY_SELECTION_HIGHLIGHT = 0.1;
const OPACITY_WORD_HIGHLIGHT = 0.12;
const OPACITY_ACTIVE_TINT = 0.14;
const OPACITY_FIND_MATCH_HIGHLIGHT = 0.15;
const OPACITY_DIFF_INSERTED_TEXT = 0.16;
const OPACITY_SELECTION = 0.2;
const OPACITY_DIFF_DIAGONAL = 0.25;
const OPACITY_SCROLLBAR = 0.35;
const OPACITY_FOCUS_OUTLINE = 0.4;
const OPACITY_BORDER_HIGHLIGHT = 0.5;
const OPACITY_SCROLLBAR_HOVER = 0.55;
const OPACITY_FOCUS_BORDER = 0.6;
const OPACITY_OVERVIEW_RULER = 0.75;
const OPACITY_WIDGET_SHADOW = 0.8;
const OPACITY_BUTTON_HOVER = 0.85;

function buildBaseAndSurfaceColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents, status } = palette;
  return {
    foreground: neutrals.foreground,
    disabledForeground: neutrals.subtleForeground,
    errorForeground: status.error,
    descriptionForeground: neutrals.mutedForeground,
    'icon.foreground': neutrals.secondaryForeground,
    focusBorder: applyOpacity(accents.vividYellow, OPACITY_FOCUS_BORDER),
    'widget.border': neutrals.borderStrong,
    'widget.shadow': applyOpacity(surfaces.level1Focus, OPACITY_WIDGET_SHADOW),
    'selection.background': applyOpacity(accents.iceCyan, OPACITY_SELECTION),
    'sash.hoverBorder': accents.structureCyan,
    'textLink.foreground': accents.iceCyan,
    'textLink.activeForeground': accents.structureCyan,
    'editor.background': surfaces.level1Focus,
    'editorGutter.background': surfaces.level1Focus,
    'minimap.background': surfaces.level1Focus,
    'editorStickyScroll.background': surfaces.level1Focus,
    'editor.foreground': neutrals.foreground,
    'editorLineNumber.foreground': neutrals.subtleForeground,
    'editorLineNumber.activeForeground': neutrals.foreground,
    'editorCursor.foreground': accents.vividYellow,
    'editorWhitespace.foreground': neutrals.borderStrong,
    'editorIndentGuide.background1': neutrals.border,
    'editorIndentGuide.activeBackground1': neutrals.borderStrong,
    'editorRuler.foreground': neutrals.border,
    'scrollbar.shadow': surfaces.level0Frame,
    'scrollbarSlider.background': applyOpacity(neutrals.borderStrong, OPACITY_SCROLLBAR),
    'scrollbarSlider.hoverBackground': applyOpacity(
      neutrals.borderStrong,
      OPACITY_SCROLLBAR_HOVER,
    ),
    'scrollbarSlider.activeBackground': applyOpacity(
      neutrals.subtleForeground,
      OPACITY_OVERVIEW_RULER,
    ),
  };
}

function buildNavigationAndChromeColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents } = palette;
  return {
    'activityBar.background': surfaces.level0Frame,
    'activityBar.foreground': accents.vividYellow,
    'activityBar.inactiveForeground': neutrals.commentForeground,
    'activityBar.border': neutrals.border,
    'activityBar.activeBorder': accents.vividYellow,
    'activityBarBadge.background': accents.vividYellow,
    'activityBarBadge.foreground': surfaces.level1Focus,
    'sideBar.background': surfaces.level0Frame,
    'sideBar.foreground': neutrals.secondaryForeground,
    'sideBar.border': neutrals.border,
    'sideBarTitle.foreground': neutrals.foreground,
    'sideBarSectionHeader.background': surfaces.level0Frame,
    'sideBarSectionHeader.foreground': neutrals.silverForeground,
    'sideBarSectionHeader.border': neutrals.borderSubtle,
    'panel.background': surfaces.level0Frame,
    'panel.border': neutrals.border,
    'panelTitle.activeBorder': accents.vividYellow,
    'panelTitle.activeForeground': accents.vividYellow,
    'panelTitle.inactiveForeground': neutrals.commentForeground,
    'statusBar.background': surfaces.level0Frame,
    'statusBar.foreground': neutrals.secondaryForeground,
    'statusBar.border': neutrals.border,
    'statusBar.noFolderBackground': surfaces.level0Frame,
    'statusBar.debuggingBackground': accents.vividYellow,
    'statusBar.debuggingForeground': surfaces.level1Focus,
    'titleBar.activeBackground': surfaces.level0Frame,
    'titleBar.activeForeground': neutrals.secondaryForeground,
    'titleBar.inactiveBackground': neutrals.inactiveFrameSurface,
    'titleBar.inactiveForeground': neutrals.commentForeground,
    'titleBar.border': neutrals.border,
    'editorGroup.border': neutrals.border,
    'editorGroupHeader.tabsBackground': surfaces.level0Frame,
    'editorGroupHeader.tabsBorder': neutrals.border,
    'editorGroupHeader.border': neutrals.border,
    'tab.activeBackground': surfaces.level1Focus,
    'tab.activeForeground': accents.vividYellow,
    'tab.activeBorderTop': accents.vividYellow,
    'tab.activeBorder': surfaces.level1Focus,
    'tab.inactiveBackground': surfaces.level0Frame,
    'tab.inactiveForeground': neutrals.inactiveForeground,
    'tab.unfocusedActiveBackground': surfaces.level0Frame,
    'tab.unfocusedActiveForeground': neutrals.secondaryForeground,
    'tab.border': neutrals.borderSubtle,
    'tab.hoverBackground': neutrals.lineHighlightSurface,
    'breadcrumb.background': surfaces.level1Focus,
    'breadcrumb.foreground': neutrals.mutedForeground,
    'breadcrumb.focusForeground': neutrals.foreground,
    'breadcrumb.activeSelectionForeground': accents.vividYellow,
    'list.hoverBackground': surfaces.level2Elevated,
    'list.activeSelectionBackground': applyOpacity(accents.vividYellow, OPACITY_ACTIVE_TINT),
    'list.activeSelectionForeground': accents.vividYellow,
    'list.inactiveSelectionBackground': applyOpacity(accents.vividYellow, OPACITY_SUBTLE_TINT),
    'list.inactiveSelectionForeground': accents.vividYellow,
    'list.focusOutline': applyOpacity(accents.vividYellow, OPACITY_FOCUS_OUTLINE),
    'list.highlightForeground': accents.vividYellow,
    'button.background': accents.structureCyan,
    'button.foreground': surfaces.level1Focus,
    'button.hoverBackground': applyOpacity(accents.structureCyan, OPACITY_BUTTON_HOVER),
    'button.secondaryBackground': surfaces.level2Elevated,
    'button.secondaryForeground': neutrals.foreground,
    'badge.background': accents.structureCyan,
    'badge.foreground': surfaces.level1Focus,
  };
}

function buildElevatedWidgetColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents } = palette;
  return {
    'editorWidget.background': surfaces.level2Elevated,
    'editorWidget.foreground': neutrals.foreground,
    'editorWidget.border': neutrals.borderStrong,
    'editorHoverWidget.background': surfaces.level2Elevated,
    'editorHoverWidget.foreground': neutrals.foreground,
    'editorHoverWidget.border': neutrals.borderStrong,
    'editorHoverWidget.statusBarBackground': neutrals.borderSubtle,
    'editorSuggestWidget.background': surfaces.level2Elevated,
    'editorSuggestWidget.foreground': neutrals.foreground,
    'editorSuggestWidget.border': neutrals.borderStrong,
    'editorSuggestWidget.selectedBackground': applyOpacity(
      accents.vividYellow,
      OPACITY_ACTIVE_TINT,
    ),
    'editorSuggestWidget.selectedForeground': accents.vividYellow,
    'editorSuggestWidget.highlightForeground': accents.vividYellow,
    'menu.background': surfaces.level2Elevated,
    'menu.foreground': neutrals.foreground,
    'menu.selectionBackground': applyOpacity(accents.vividYellow, OPACITY_ACTIVE_TINT),
    'menu.selectionForeground': accents.vividYellow,
    'menu.separatorBackground': neutrals.borderStrong,
    'menu.border': neutrals.borderStrong,
    'dropdown.background': surfaces.level2Elevated,
    'dropdown.listBackground': surfaces.level2Elevated,
    'dropdown.foreground': neutrals.foreground,
    'dropdown.border': neutrals.borderStrong,
    'input.background': neutrals.inputSurface,
    'input.foreground': neutrals.foreground,
    'input.placeholderForeground': neutrals.commentForeground,
    'input.border': neutrals.borderStrong,
    'inputOption.activeBorder': accents.structureCyan,
    'inputOption.activeBackground': applyOpacity(accents.structureCyan, OPACITY_SELECTION),
    'inputOption.activeForeground': neutrals.foreground,
    'quickInput.background': surfaces.level2Elevated,
    'quickInput.foreground': neutrals.foreground,
    'quickInputList.focusBackground': applyOpacity(accents.vividYellow, OPACITY_ACTIVE_TINT),
    'quickInputList.focusForeground': accents.vividYellow,
    'quickInputList.focusIconForeground': accents.vividYellow,
    'pickerGroup.border': neutrals.borderStrong,
    'pickerGroup.foreground': accents.warmGold,
    'notifications.background': surfaces.level2Elevated,
    'notifications.foreground': neutrals.foreground,
    'notifications.border': neutrals.borderStrong,
    'notificationCenterHeader.background': neutrals.borderSubtle,
    'notificationCenterHeader.foreground': neutrals.foreground,
  };
}

function buildEditorInteractionColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents, status } = palette;
  return {
    'editor.lineHighlightBackground': neutrals.lineHighlightSurface,
    'editor.lineHighlightBorder': applyOpacity(surfaces.level1Focus, OPACITY_TRANSPARENT),
    'editor.selectionBackground': applyOpacity(accents.iceCyan, OPACITY_SELECTION),
    'editor.inactiveSelectionBackground': applyOpacity(accents.iceCyan, OPACITY_ACTIVE_TINT),
    'editor.selectionHighlightBackground': applyOpacity(
      accents.iceCyan,
      OPACITY_SELECTION_HIGHLIGHT,
    ),
    'editor.selectionHighlightBorder': applyOpacity(accents.iceCyan, OPACITY_BORDER_HIGHLIGHT),
    'editor.wordHighlightBackground': applyOpacity(accents.iceCyan, OPACITY_WORD_HIGHLIGHT),
    'editor.wordHighlightBorder': applyOpacity(accents.iceCyan, OPACITY_BORDER_HIGHLIGHT),
    'editor.wordHighlightStrongBackground': applyOpacity(accents.iceCyan, OPACITY_SELECTION),
    'editor.wordHighlightStrongBorder': applyOpacity(accents.iceCyan, OPACITY_BORDER_HIGHLIGHT),
    'editor.findMatchBackground': applyOpacity(accents.vividYellow, OPACITY_SELECTION),
    'editor.findMatchBorder': accents.vividYellow,
    'editor.findMatchHighlightBackground': applyOpacity(
      accents.warmGold,
      OPACITY_FIND_MATCH_HIGHLIGHT,
    ),
    'editor.findMatchHighlightBorder': applyOpacity(accents.warmGold, OPACITY_BORDER_HIGHLIGHT),
    'editor.findRangeHighlightBackground': applyOpacity(accents.warmGold, OPACITY_SUBTLE_TINT),
    'editorBracketMatch.background': applyOpacity(accents.iceCyan, OPACITY_DIFF_INSERTED_TEXT),
    'editorBracketMatch.border': accents.iceCyan,
    'editorOverviewRuler.findMatchForeground': accents.vividYellow,
    'editorOverviewRuler.selectionHighlightForeground': applyOpacity(
      accents.iceCyan,
      OPACITY_OVERVIEW_RULER,
    ),
    'editorOverviewRuler.errorForeground': status.error,
    'editorOverviewRuler.warningForeground': status.warning,
    'editorOverviewRuler.infoForeground': status.info,
    'editorOverviewRuler.addedForeground': status.success,
    'editorOverviewRuler.modifiedForeground': status.modified,
    'editorOverviewRuler.deletedForeground': status.deleted,
  };
}

function buildDiffAndGitColors(palette: SemanticPalette): WorkbenchColors {
  const { neutrals, accents, status } = palette;
  return {
    'diffEditor.insertedLineBackground': applyOpacity(status.success, OPACITY_SUBTLE_TINT),
    'diffEditor.insertedTextBackground': applyOpacity(status.success, OPACITY_DIFF_INSERTED_TEXT),
    'diffEditor.removedLineBackground': applyOpacity(status.deleted, OPACITY_SUBTLE_TINT),
    'diffEditor.removedTextBackground': applyOpacity(status.deleted, OPACITY_ACTIVE_TINT),
    'diffEditor.diagonalFill': applyOpacity(neutrals.borderStrong, OPACITY_DIFF_DIAGONAL),
    'diffEditor.border': neutrals.border,
    'editorGutter.addedBackground': status.success,
    'editorGutter.modifiedBackground': status.modified,
    'editorGutter.deletedBackground': status.deleted,
    'gitDecoration.addedResourceForeground': status.success,
    'gitDecoration.modifiedResourceForeground': status.modified,
    'gitDecoration.deletedResourceForeground': status.deleted,
    'gitDecoration.untrackedResourceForeground': status.success,
    'gitDecoration.ignoredResourceForeground': neutrals.subtleForeground,
    'gitDecoration.conflictingResourceForeground': accents.warmGold,
    'gitDecoration.renamedResourceForeground': accents.iceCyan,
  };
}

function buildDiagnosticColors(palette: SemanticPalette): WorkbenchColors {
  const { status } = palette;
  return {
    'editorError.foreground': status.error,
    'editorWarning.foreground': status.warning,
    'editorInfo.foreground': status.info,
    'problemsErrorIcon.foreground': status.error,
    'problemsWarningIcon.foreground': status.warning,
    'problemsInfoIcon.foreground': status.info,
    'inputValidation.errorBackground': applyOpacity(status.error, OPACITY_DIFF_INSERTED_TEXT),
    'inputValidation.errorBorder': status.error,
    'inputValidation.warningBackground': applyOpacity(status.warning, OPACITY_DIFF_INSERTED_TEXT),
    'inputValidation.warningBorder': status.warning,
    'inputValidation.infoBackground': applyOpacity(status.info, OPACITY_DIFF_INSERTED_TEXT),
    'inputValidation.infoBorder': status.info,
  };
}

function buildTerminalColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents, ansi } = palette;
  return {
    'terminal.background': surfaces.level0Frame,
    'terminal.foreground': neutrals.foreground,
    'terminal.border': neutrals.border,
    'terminalCursor.foreground': accents.vividYellow,
    'terminal.selectionBackground': applyOpacity(accents.iceCyan, OPACITY_SELECTION),
    'terminal.findMatchBackground': applyOpacity(accents.vividYellow, OPACITY_SELECTION),
    'terminal.findMatchBorder': accents.vividYellow,
    'terminal.findMatchHighlightBackground': applyOpacity(
      accents.warmGold,
      OPACITY_FIND_MATCH_HIGHLIGHT,
    ),
    'terminal.ansiBlack': ansi.black,
    'terminal.ansiRed': ansi.red,
    'terminal.ansiGreen': ansi.green,
    'terminal.ansiYellow': ansi.yellow,
    'terminal.ansiBlue': ansi.blue,
    'terminal.ansiMagenta': ansi.magenta,
    'terminal.ansiCyan': ansi.cyan,
    'terminal.ansiWhite': ansi.white,
    'terminal.ansiBrightBlack': ansi.brightBlack,
    'terminal.ansiBrightRed': ansi.brightRed,
    'terminal.ansiBrightGreen': ansi.brightGreen,
    'terminal.ansiBrightYellow': ansi.brightYellow,
    'terminal.ansiBrightBlue': ansi.brightBlue,
    'terminal.ansiBrightMagenta': ansi.brightMagenta,
    'terminal.ansiBrightCyan': ansi.brightCyan,
    'terminal.ansiBrightWhite': ansi.brightWhite,
  };
}

/** Construye el mapa inmutable completo de colores Workbench a partir de SemanticPalette. */
export function buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors {
  return Object.freeze({
    ...buildBaseAndSurfaceColors(palette),
    ...buildNavigationAndChromeColors(palette),
    ...buildElevatedWidgetColors(palette),
    ...buildEditorInteractionColors(palette),
    ...buildDiffAndGitColors(palette),
    ...buildDiagnosticColors(palette),
    ...buildTerminalColors(palette),
  });
}
