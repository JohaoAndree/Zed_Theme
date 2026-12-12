/**
 * Mapeador puro de colores del Workbench, interaccion del editor, diffs,
 * diagnosticos y terminal integrada de VS Code a partir de SemanticPalette.
 */

import { applyOpacity, type SemanticPalette } from '../palette/semantic-palette.js';
import type { WorkbenchColors } from './theme-document.js';

const OPACITY_LINE_HIGHLIGHT = 0.06;
const OPACITY_SELECTION = 0.28;
const OPACITY_INACTIVE_SELECTION = 0.16;
const OPACITY_SELECTION_HIGHLIGHT = 0.12;
const OPACITY_SELECTION_HIGHLIGHT_BORDER = 0.75;
const OPACITY_WORD_HIGHLIGHT = 0.14;
const OPACITY_WORD_HIGHLIGHT_STRONG = 0.22;
const OPACITY_WORD_HIGHLIGHT_BORDER = 0.55;
const OPACITY_FIND_MATCH = 0.34;
const OPACITY_FIND_MATCH_HIGHLIGHT = 0.22;
const OPACITY_FIND_MATCH_HIGHLIGHT_BORDER = 0.45;
const OPACITY_FIND_RANGE_HIGHLIGHT = 0.08;
const OPACITY_BRACKET_MATCH = 0.18;
const OPACITY_DIFF_LINE = 0.12;
const OPACITY_DIFF_TEXT = 0.28;
const OPACITY_DIFF_DIAGONAL = 0.25;
const OPACITY_LIST_HOVER = 0.08;
const OPACITY_LIST_ACTIVE = 0.22;
const OPACITY_LIST_INACTIVE = 0.14;
const OPACITY_SCROLLBAR = 0.35;
const OPACITY_SCROLLBAR_HOVER = 0.55;
const OPACITY_SCROLLBAR_ACTIVE = 0.75;
const OPACITY_VALIDATION_BG = 0.16;
const OPACITY_BUTTON_HOVER = 0.85;
const OPACITY_OVERVIEW_RULER = 0.75;
const OPACITY_TAB_HOVER = 0.55;
const OPACITY_INPUT_OPTION_BG = 0.2;

function buildBaseAndSurfaceColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents, status } = palette;
  return {
    foreground: neutrals.foreground,
    disabledForeground: neutrals.subtleForeground,
    errorForeground: status.error,
    descriptionForeground: neutrals.mutedForeground,
    'icon.foreground': neutrals.secondaryForeground,
    focusBorder: accents.skyBlue,
    'widget.border': neutrals.borderStrong,
    'selection.background': applyOpacity(accents.skyBlue, OPACITY_SELECTION),
    'sash.hoverBorder': accents.skyBlue,
    'textLink.foreground': accents.skyBlue,
    'textLink.activeForeground': accents.iceCyan,
    'editor.background': surfaces.level1Focus,
    'editor.foreground': neutrals.foreground,
    'editorLineNumber.foreground': neutrals.subtleForeground,
    'editorLineNumber.activeForeground': neutrals.foreground,
    'editorCursor.foreground': accents.amberGold,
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
      OPACITY_SCROLLBAR_ACTIVE,
    ),
  };
}

function buildNavigationAndChromeColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents } = palette;
  return {
    'activityBar.background': surfaces.level0Frame,
    'activityBar.foreground': neutrals.foreground,
    'activityBar.inactiveForeground': neutrals.mutedForeground,
    'activityBar.border': neutrals.border,
    'activityBar.activeBorder': accents.skyBlue,
    'activityBarBadge.background': accents.skyBlue,
    'activityBarBadge.foreground': surfaces.level0Frame,
    'sideBar.background': surfaces.level0Frame,
    'sideBar.foreground': neutrals.secondaryForeground,
    'sideBar.border': neutrals.border,
    'sideBarTitle.foreground': neutrals.foreground,
    'sideBarSectionHeader.background': surfaces.level0Frame,
    'sideBarSectionHeader.foreground': neutrals.foreground,
    'sideBarSectionHeader.border': neutrals.border,
    'panel.background': surfaces.level0Frame,
    'panel.border': neutrals.border,
    'panelTitle.activeBorder': accents.skyBlue,
    'panelTitle.activeForeground': neutrals.foreground,
    'panelTitle.inactiveForeground': neutrals.mutedForeground,
    'statusBar.background': surfaces.level0Frame,
    'statusBar.foreground': neutrals.secondaryForeground,
    'statusBar.border': neutrals.border,
    'statusBar.noFolderBackground': surfaces.level0Frame,
    'statusBar.debuggingBackground': accents.terracottaOrange,
    'statusBar.debuggingForeground': surfaces.level0Frame,
    'titleBar.activeBackground': surfaces.level0Frame,
    'titleBar.activeForeground': neutrals.foreground,
    'titleBar.inactiveBackground': surfaces.level0Frame,
    'titleBar.inactiveForeground': neutrals.mutedForeground,
    'titleBar.border': neutrals.border,
    'editorGroup.border': neutrals.border,
    'editorGroupHeader.tabsBackground': surfaces.level0Frame,
    'editorGroupHeader.tabsBorder': neutrals.border,
    'tab.activeBackground': surfaces.level1Focus,
    'tab.activeForeground': neutrals.foreground,
    'tab.activeBorderTop': accents.skyBlue,
    'tab.inactiveBackground': surfaces.level0Frame,
    'tab.inactiveForeground': neutrals.mutedForeground,
    'tab.unfocusedActiveBackground': surfaces.level0Frame,
    'tab.unfocusedActiveForeground': neutrals.secondaryForeground,
    'tab.border': neutrals.border,
    'tab.hoverBackground': applyOpacity(surfaces.level1Focus, OPACITY_TAB_HOVER),
    'breadcrumb.background': surfaces.level1Focus,
    'breadcrumb.foreground': neutrals.mutedForeground,
    'breadcrumb.focusForeground': neutrals.foreground,
    'breadcrumb.activeSelectionForeground': accents.skyBlue,
    'list.hoverBackground': applyOpacity(neutrals.foreground, OPACITY_LIST_HOVER),
    'list.activeSelectionBackground': applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE),
    'list.activeSelectionForeground': neutrals.foreground,
    'list.inactiveSelectionBackground': applyOpacity(neutrals.foreground, OPACITY_LIST_INACTIVE),
    'list.inactiveSelectionForeground': neutrals.foreground,
    'list.highlightForeground': accents.amberGold,
    'button.background': accents.skyBlue,
    'button.foreground': surfaces.level0Frame,
    'button.hoverBackground': applyOpacity(accents.skyBlue, OPACITY_BUTTON_HOVER),
    'button.secondaryBackground': surfaces.level2Elevated,
    'button.secondaryForeground': neutrals.foreground,
    'badge.background': accents.skyBlue,
    'badge.foreground': surfaces.level0Frame,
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
    'editorSuggestWidget.background': surfaces.level2Elevated,
    'editorSuggestWidget.foreground': neutrals.foreground,
    'editorSuggestWidget.border': neutrals.borderStrong,
    'editorSuggestWidget.selectedBackground': applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE),
    'editorSuggestWidget.highlightForeground': accents.amberGold,
    'menu.background': surfaces.level2Elevated,
    'menu.foreground': neutrals.foreground,
    'menu.selectionBackground': applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE),
    'menu.selectionForeground': neutrals.foreground,
    'menu.separatorBackground': neutrals.borderStrong,
    'menu.border': neutrals.borderStrong,
    'dropdown.background': surfaces.level2Elevated,
    'dropdown.listBackground': surfaces.level2Elevated,
    'dropdown.foreground': neutrals.foreground,
    'dropdown.border': neutrals.borderStrong,
    'input.background': surfaces.level2Elevated,
    'input.foreground': neutrals.foreground,
    'input.placeholderForeground': neutrals.mutedForeground,
    'input.border': neutrals.borderStrong,
    'inputOption.activeBorder': accents.skyBlue,
    'inputOption.activeBackground': applyOpacity(accents.skyBlue, OPACITY_INPUT_OPTION_BG),
    'inputOption.activeForeground': neutrals.foreground,
    'quickInput.background': surfaces.level2Elevated,
    'quickInput.foreground': neutrals.foreground,
    'quickInputList.focusBackground': applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE),
    'notifications.background': surfaces.level2Elevated,
    'notifications.foreground': neutrals.foreground,
    'notifications.border': neutrals.borderStrong,
    'notificationCenterHeader.background': surfaces.level2Elevated,
    'notificationCenterHeader.foreground': neutrals.foreground,
  };
}

function buildEditorInteractionColors(palette: SemanticPalette): WorkbenchColors {
  const { neutrals, accents, status } = palette;
  return {
    'editor.lineHighlightBackground': applyOpacity(neutrals.foreground, OPACITY_LINE_HIGHLIGHT),
    'editor.lineHighlightBorder': neutrals.border,
    'editor.selectionBackground': applyOpacity(accents.skyBlue, OPACITY_SELECTION),
    'editor.inactiveSelectionBackground': applyOpacity(
      accents.skyBlue,
      OPACITY_INACTIVE_SELECTION,
    ),
    'editor.selectionHighlightBackground': applyOpacity(
      accents.skyBlue,
      OPACITY_SELECTION_HIGHLIGHT,
    ),
    'editor.selectionHighlightBorder': applyOpacity(
      accents.skyBlue,
      OPACITY_SELECTION_HIGHLIGHT_BORDER,
    ),
    'editor.wordHighlightBackground': applyOpacity(accents.skyBlue, OPACITY_WORD_HIGHLIGHT),
    'editor.wordHighlightBorder': applyOpacity(accents.skyBlue, OPACITY_WORD_HIGHLIGHT_BORDER),
    'editor.wordHighlightStrongBackground': applyOpacity(
      accents.skyBlue,
      OPACITY_WORD_HIGHLIGHT_STRONG,
    ),
    'editor.wordHighlightStrongBorder': applyOpacity(
      accents.skyBlue,
      OPACITY_WORD_HIGHLIGHT_BORDER,
    ),
    'editor.findMatchBackground': applyOpacity(accents.terracottaOrange, OPACITY_FIND_MATCH),
    'editor.findMatchBorder': accents.amberGold,
    'editor.findMatchHighlightBackground': applyOpacity(
      accents.amberGold,
      OPACITY_FIND_MATCH_HIGHLIGHT,
    ),
    'editor.findMatchHighlightBorder': applyOpacity(
      accents.amberGold,
      OPACITY_FIND_MATCH_HIGHLIGHT_BORDER,
    ),
    'editor.findRangeHighlightBackground': applyOpacity(
      accents.amberGold,
      OPACITY_FIND_RANGE_HIGHLIGHT,
    ),
    'editorBracketMatch.background': applyOpacity(accents.iceCyan, OPACITY_BRACKET_MATCH),
    'editorBracketMatch.border': accents.iceCyan,
    'editorOverviewRuler.findMatchForeground': accents.amberGold,
    'editorOverviewRuler.selectionHighlightForeground': applyOpacity(
      accents.skyBlue,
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
    'diffEditor.insertedLineBackground': applyOpacity(status.success, OPACITY_DIFF_LINE),
    'diffEditor.insertedTextBackground': applyOpacity(status.success, OPACITY_DIFF_TEXT),
    'diffEditor.removedLineBackground': applyOpacity(status.deleted, OPACITY_DIFF_LINE),
    'diffEditor.removedTextBackground': applyOpacity(status.deleted, OPACITY_DIFF_TEXT),
    'diffEditor.diagonalFill': applyOpacity(neutrals.borderStrong, OPACITY_DIFF_DIAGONAL),
    'diffEditor.border': neutrals.border,
    'editorGutter.addedBackground': status.success,
    'editorGutter.modifiedBackground': status.modified,
    'editorGutter.deletedBackground': status.deleted,
    'gitDecoration.addedResourceForeground': status.success,
    'gitDecoration.modifiedResourceForeground': status.modified,
    'gitDecoration.deletedResourceForeground': status.deleted,
    'gitDecoration.untrackedResourceForeground': accents.mintTurquoise,
    'gitDecoration.ignoredResourceForeground': neutrals.subtleForeground,
    'gitDecoration.conflictingResourceForeground': accents.terracottaOrange,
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
    'inputValidation.errorBackground': applyOpacity(status.error, OPACITY_VALIDATION_BG),
    'inputValidation.errorBorder': status.error,
    'inputValidation.warningBackground': applyOpacity(status.warning, OPACITY_VALIDATION_BG),
    'inputValidation.warningBorder': status.warning,
    'inputValidation.infoBackground': applyOpacity(status.info, OPACITY_VALIDATION_BG),
    'inputValidation.infoBorder': status.info,
  };
}

function buildTerminalColors(palette: SemanticPalette): WorkbenchColors {
  const { surfaces, neutrals, accents, ansi } = palette;
  return {
    'terminal.background': surfaces.level0Frame,
    'terminal.foreground': neutrals.foreground,
    'terminal.border': neutrals.border,
    'terminalCursor.foreground': accents.amberGold,
    'terminal.selectionBackground': applyOpacity(accents.skyBlue, OPACITY_SELECTION),
    'terminal.findMatchBackground': applyOpacity(accents.terracottaOrange, OPACITY_FIND_MATCH),
    'terminal.findMatchBorder': accents.amberGold,
    'terminal.findMatchHighlightBackground': applyOpacity(
      accents.amberGold,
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
