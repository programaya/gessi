la plantilla tiene los archivos

```scss
//  styles.scss

/* You can add global styles to this file, and also import other style files */
:root {
    --fontFamily: 'Outfit', sans-serif;
    --daxaColor: #0f79f3;
    --primaryColor: #796df6;
    --dangerColor: #e74c3c;
    --infoColor: #00cae3;
    --warningColor: #ffb264;
    --successColor: #2ed47e;
    --blackColor: #475569;
    --whiteColor: #ffffff;
    --bodyColor: #919aa3;
    --transition: .5s;
    --fontSize: 16px;
    --borderBoxShadow: rgba(0, 0, 0, .05) 0px 6px 24px 0px, rgba(0, 0, 0, .08) 0px 0px 0px 1px;
}
*, ::after, ::before {
    box-sizing: border-box;
}
body {
    margin: 0;
    padding: 0;
    color: var(--blackColor);
    background-color: #eff3f9;
    font: {
        weight: 400;
        size: var(--fontSize);
        family: var(--fontFamily);
    };
}
a {
    transition: var(--transition);
    color: var(--blackColor);
    text-decoration: none;
    outline: 0 !important;

    &:hover {
        text-decoration: none;
        color: var(--daxaColor);
    }
}
.d-table {
    width: 100%;
    height: 100%;

    &-cell {
        vertical-align: middle;
    }
}
img {
    max-width: 100%;
    height: auto;
}
input {
    font: {
        family: var(--fontFamily);
        size: var(--fontSize);
    };
}
button {
    font: {
        family: var(--fontFamily) !important;
        size: var(--fontSize) !important;
    };
}
.mb-25 {
    margin-bottom: 25px !important;
}

// Utilities CSS
@import "./utilities";

// UI Kit CSS
@import "./ui-kit";

// Typography CSS
@import "./typography";

// RTL CSS
@import "./rtl";

// Dark CSS
@import "./dark";

/* Max width 767px */
@media only screen and (max-width : 767px) {

    body {
        font-size: 14px;
    }
    .mb-25 {
        margin-bottom: 15px !important;
    }
    button {
        font-size: 14px !important;
    }

}

/* Min width 576px to Max width 767px */
@media only screen and (min-width : 576px) and (max-width : 767px) {

    .mb-25 {
        margin-bottom: 20px !important;
    }

}

/* Min width 768px to Max width 991px */
@media only screen and (min-width : 768px) and (max-width : 991px) {

    body {
        font-size: 15px;
    }
    button {
        font-size: 15px !important;
    }

}

/* Min width 992px to Max width 1199px */
@media only screen and (min-width : 992px) and (max-width : 1199px) {}

/* Min width 1200px to Max width 1399px */
@media only screen and (min-width: 1200px) and (max-width: 1399px) {}

/* Min width 1600px */
@media only screen and (min-width: 1600px) {}
html, body { height: 100%; }
body { margin: 0; font-family: Roboto, "Helvetica Neue", sans-serif; }
```


```scss
// _dark.scss


.dark-theme {
    background-color: #131920;
    color: var(--whiteColor);

    // Default Variable
    --mat-ripple-color: rgba(255, 255, 255, 0.1);
    --mat-option-label-text-color: rgba(255, 255, 255, 0.87);
    --mat-option-hover-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-option-focus-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-option-selected-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-optgroup-label-text-color: rgba(255, 255, 255, 0.87);
    --mat-full-pseudo-checkbox-unselected-icon-color: rgba(255, 255, 255, 0.54);
    --mat-app-text-color: rgba(255, 255, 255, 0.87);
    --mat-card-subtitle-text-color: rgba(255, 255, 255, 0.54);
    --mdc-outlined-card-outline-color: rgba(255, 255, 255, 0.12);
    --mat-form-field-enabled-select-arrow-color: rgba(255, 255, 255, 0.54);
    --mat-form-field-disabled-select-arrow-color: rgba(255, 255, 255, 0.38);
    --mat-form-field-disabled-input-text-placeholder-color: rgba(255, 255, 255, 0.38);
    --mat-form-field-state-layer-color: rgba(255, 255, 255, 0.87);
    --mdc-outlined-text-field-outline-color: rgba(255, 255, 255, 0.38);
    --mdc-outlined-text-field-disabled-outline-color: rgba(255, 255, 255, 0.06);
    --mdc-outlined-text-field-hover-outline-color: rgba(255, 255, 255, 0.87);
    --mdc-outlined-text-field-label-text-color: rgba(255, 255, 255, 0.6);
    --mdc-outlined-text-field-hover-label-text-color: rgba(255, 255, 255, 0.6);
    --mdc-outlined-text-field-disabled-label-text-color: rgba(255, 255, 255, 0.38);
    --mdc-outlined-text-field-input-text-color: rgba(255, 255, 255, 0.87);
    --mdc-outlined-text-field-disabled-input-text-color: rgba(255, 255, 255, 0.38);
    --mdc-outlined-text-field-input-text-placeholder-color: rgba(255, 255, 255, 0.6);
    --mdc-filled-text-field-active-indicator-color: rgba(255, 255, 255, 0.42);
    --mdc-filled-text-field-disabled-active-indicator-color: rgba(255, 255, 255, 0.06);
    --mdc-filled-text-field-hover-active-indicator-color: rgba(255, 255, 255, 0.87);
    --mdc-filled-text-field-label-text-color: rgba(255, 255, 255, 0.6);
    --mdc-filled-text-field-hover-label-text-color: rgba(255, 255, 255, 0.6);
    --mdc-filled-text-field-disabled-label-text-color: rgba(255, 255, 255, 0.38);
    --mdc-filled-text-field-input-text-color: rgba(255, 255, 255, 0.87);
    --mdc-filled-text-field-disabled-input-text-color: rgba(255, 255, 255, 0.38);
    --mdc-filled-text-field-input-text-placeholder-color: rgba(255, 255, 255, 0.6);
    --mat-select-enabled-trigger-text-color: rgba(255, 255, 255, 0.87);
    --mat-select-disabled-trigger-text-color: rgba(255, 255, 255, 0.38);
    --mat-select-placeholder-text-color: rgba(255, 255, 255, 0.6);
    --mat-select-enabled-arrow-color: rgba(255, 255, 255, 0.54);
    --mat-select-disabled-arrow-color: rgba(255, 255, 255, 0.38);
    --mdc-dialog-subhead-color: rgba(255, 255, 255, 0.87);
    --mdc-dialog-supporting-text-color: rgba(255, 255, 255, 0.6);
    --mat-menu-item-label-text-color: rgba(255, 255, 255, 0.87);
    --mat-menu-item-icon-color: rgba(255, 255, 255, 0.87);
    --mat-menu-item-hover-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-menu-item-focus-state-layer-color: rgba(255, 255, 255, 0.04);
    --mdc-list-list-item-hover-label-text-color: rgba(255, 255, 255, 0.87);
    --mdc-list-list-item-hover-leading-icon-color: rgba(255, 255, 255, 0.38);
    --mdc-list-list-item-hover-trailing-icon-color: rgba(255, 255, 255, 0.38);
    --mdc-list-list-item-focus-label-text-color: rgba(255, 255, 255, 0.87);
    --mdc-list-list-item-label-text-color: rgba(255, 255, 255, 0.87);
    --mdc-list-list-item-supporting-text-color: rgba(255, 255, 255, 0.54);
    --mdc-list-list-item-leading-icon-color: rgba(255, 255, 255, 0.38);
    --mdc-list-list-item-trailing-supporting-text-color: rgba(255, 255, 255, 0.38);
    --mdc-list-list-item-trailing-icon-color: rgba(255, 255, 255, 0.38);
    --mdc-list-list-item-selected-trailing-icon-color: rgba(255, 255, 255, 0.38);
    --mat-paginator-container-text-color: rgba(255, 255, 255, 0.87);
    --mat-paginator-enabled-icon-color: rgba(255, 255, 255, 0.54);
    --mat-paginator-disabled-icon-color: rgba(255, 255, 255, 0.12);
    --mdc-checkbox-unselected-pressed-icon-color: rgba(255, 255, 255, 0.54);
    --mdc-checkbox-disabled-selected-icon-color: rgba(255, 255, 255, 0.38);
    --mdc-checkbox-disabled-unselected-icon-color: rgba(255, 255, 255, 0.38);
    --mat-outlined-button-ripple-color: rgba(255, 255, 255, 0.1);
    --mdc-outlined-button-outline-color: rgba(255, 255, 255, 0.12);
    --mdc-outlined-button-disabled-outline-color: rgba(255, 255, 255, 0.12);
    --mdc-outlined-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
    --mat-protected-button-ripple-color: rgba(255, 255, 255, 0.1);
    --mdc-protected-button-disabled-container-color: rgba(255, 255, 255, 0.12);
    --mdc-protected-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
    --mat-filled-button-ripple-color: rgba(255, 255, 255, 0.1);
    --mdc-filled-button-disabled-container-color: rgba(255, 255, 255, 0.12);
    --mdc-filled-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
    --mat-text-button-ripple-color: rgba(255, 255, 255, 0.1);
    --mdc-text-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
    --mdc-icon-button-disabled-icon-color: rgba(255, 255, 255, 0.38);
    --mat-icon-button-ripple-color: rgba(255, 255, 255, 0.1);
    --mat-fab-disabled-state-container-color: rgba(255, 255, 255, 0.12);
    --mat-fab-disabled-state-foreground-color: rgba(255, 255, 255, 0.38);
    --mat-fab-ripple-color: rgba(255, 255, 255, 0.1);
    --mat-table-header-headline-color: rgba(255, 255, 255, 0.87);
    --mat-table-row-item-label-text-color: rgba(255, 255, 255, 0.87);
    --mat-table-row-item-outline-color: rgba(255, 255, 255, 0.12);
    --mat-badge-disabled-state-text-color: rgba(255, 255, 255, 0.38);
    --mat-bottom-sheet-container-text-color: rgba(255, 255, 255, 0.87);
    --mat-legacy-button-toggle-text-color: rgba(255, 255, 255, 0.38);
    --mat-legacy-button-toggle-state-layer-color: rgba(255, 255, 255, 0.12);
    --mat-legacy-button-toggle-selected-state-text-color: rgba(255, 255, 255, 0.54);
    --mat-legacy-button-toggle-disabled-state-text-color: rgba(255, 255, 255, 0.26);
    --mat-standard-button-toggle-text-color: rgba(255, 255, 255, 0.87);
    --mat-standard-button-toggle-selected-state-text-color: rgba(255, 255, 255, 0.87);
    --mat-standard-button-toggle-disabled-state-text-color: rgba(255, 255, 255, 0.26);
    --mat-standard-button-toggle-disabled-selected-state-text-color: rgba(255, 255, 255, 0.87);
    --mat-datepicker-toggle-icon-color: rgba(255, 255, 255, 0.54);
    --mat-datepicker-calendar-body-label-text-color: rgba(255, 255, 255, 0.54);
    --mat-datepicker-calendar-period-button-icon-color: rgba(255, 255, 255, 0.54);
    --mat-datepicker-calendar-navigation-button-icon-color: rgba(255, 255, 255, 0.54);
    --mat-datepicker-calendar-header-divider-color: rgba(255, 255, 255, 0.12);
    --mat-datepicker-calendar-header-text-color: var(--whiteColor);
    --mat-datepicker-calendar-date-today-outline-color: rgba(255, 255, 255, 0.38);
    --mat-datepicker-calendar-date-today-disabled-state-outline-color: rgba(255, 255, 255, 0.18);
    --mat-datepicker-calendar-date-text-color: rgba(255, 255, 255, 0.87);
    --mat-datepicker-calendar-date-disabled-state-text-color: rgba(255, 255, 255, 0.38);
    --mat-datepicker-calendar-date-preview-state-outline-color: rgba(255, 255, 255, 0.24);
    --mat-datepicker-range-input-separator-color: rgba(255, 255, 255, 0.87);
    --mat-datepicker-range-input-disabled-state-separator-color: rgba(255, 255, 255, 0.38);
    --mat-datepicker-range-input-disabled-state-text-color: rgba(255, 255, 255, 0.38);
    --mat-datepicker-calendar-container-background-color: #1b232d;
    --mat-datepicker-calendar-container-text-color: rgba(255, 255, 255, 0.87);
    --mat-divider-color: rgba(255, 255, 255, 0.12);
    --mat-expansion-container-text-color: rgba(255, 255, 255, 0.87);
    --mat-expansion-actions-divider-color: rgba(255, 255, 255, 0.12);
    --mat-expansion-header-hover-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-expansion-header-focus-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-expansion-header-disabled-state-text-color: rgba(255, 255, 255, 0.26);
    --mat-expansion-header-text-color: rgba(255, 255, 255, 0.87);
    --mat-expansion-header-description-color: rgba(255, 255, 255, 0.54);
    --mat-expansion-header-indicator-color: rgba(255, 255, 255, 0.54);
    --mat-sidenav-container-divider-color: rgba(255, 255, 255, 0.12);
    --mat-sidenav-container-text-color: rgba(255, 255, 255, 0.87);
    --mat-sidenav-content-text-color: rgba(255, 255, 255, 0.87);
    --mat-sidenav-scrim-color: rgba(255, 255, 255, 0.6);
    --mat-stepper-line-color: rgba(255, 255, 255, 0.12);
    --mat-stepper-header-hover-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-stepper-header-focus-state-layer-color: rgba(255, 255, 255, 0.04);
    --mat-stepper-header-label-text-color: rgba(255, 255, 255, 0.54);
    --mat-stepper-header-optional-label-text-color: rgba(255, 255, 255, 0.54);
    --mat-stepper-header-selected-state-label-text-color: rgba(255, 255, 255, 0.87);
    --mat-stepper-header-icon-background-color: rgba(255, 255, 255, 0.15);
    --mat-toolbar-container-text-color: rgba(255, 255, 255, 0.87);
    --mat-tree-node-text-color: rgba(255, 255, 255, 0.87);
    --mat-icon-button-state-layer-color: var(--whiteColor);
    --mat-icon-button-disabled-state-layer-color: var(--whiteColor);
    --mdc-icon-button-icon-color: var(--whiteColor);
    --mat-select-panel-background-color: #1b232d;
    --ngx-editor-menu-item-hover-bg-color: var(--blackColor);
    --mat-autocomplete-background-color: #1b232d;
    --mat-bottom-sheet-container-background-color: #1b232d;
    --mdc-chip-outline-color: rgba(255, 255, 255, 0.20);
    --mdc-dialog-container-color: #1b232d;
    --mat-option-selected-state-label-text-color: var(--whiteColor);
    --mat-tab-header-divider-color: rgba(255, 255, 255, 0.15);

    // Default
    a {
        color: var(--whiteColor);

        &:hover {
            color: var(--daxaColor);
        }
    }
    textarea, input {
        background-color: #1b232d;
        color: var(--whiteColor);
    }

    // Color
    .bg-white {
        background-color: #1b232d !important;
    }
    .bg-gray {
        background-color: rgba(255, 255, 255, .05) !important;
    }
    .text-black {
        color: var(--whiteColor) !important;
    }
    .text-body {
        color: rgba(255, 255, 255, .50) !important;
    }
    .text-muted {
        color: rgba(255, 255, 255, .35) !important;
    }
    .text-daxa-hover {
        &:hover {
            color: var(--daxaColor) !important;
        }
    }

    // Paragraph
    p {
        color: rgba(255, 255, 255, .50);
    }

    // Headings
    .h1, .h2, .h3, .h4, .h5, .h6, h1, h2, h3, h4, h5, h6, .display-1, .display-2, .display-3, .display-4, .display-5, .display-6 {
        color: var(--whiteColor);
    }

    // Mat Divider
    .mat-divider {
        --mat-divider-color: rgba(255, 255, 255, 0.09);
    }

    // NG Scroll
    .ng-scrollbar {
        --scrollbar-thumb-color: rgba(255, 255, 255, .1);
    }

    // Mat Card
    .mat-mdc-card {
        --mdc-elevated-card-container-color: #1b232d;
        --mat-card-subtitle-text-color: rgba(255, 255, 255, 0.54);

        &.daxa-card {
            .mat-mdc-card-header {
                .mat-mdc-card-header-text {
                    .mat-mdc-card-title {
                        .search-box {
                            i {
                                color: var(--whiteColor);
                            }
                            .input-search {
                                background: rgba(255, 255, 255, .07);
                                color: var(--whiteColor);
                                
                                &::placeholder {
                                    color: rgba(255, 255, 255, .50);
                                }
                                &:focus {
                                    &::placeholder {
                                        color: transparent;
                                    }
                                }
                            }
                        }
                    }
                    .mat-mdc-card-subtitle {
                        .mat-mdc-button {
                            &.card-header-menu-btn {
                                color: var(--whiteColor);
                            }
                            &.card-header-link-btn {
                                color: var(--whiteColor);
                            }
                        }
                        .search-box {
                            i {
                                color: var(--whiteColor);
                            }
                            .input-search {
                                background: rgba(255, 255, 255, .07);
                                color: var(--whiteColor);
                                
                                &::placeholder {
                                    color: rgba(255, 255, 255, .50);
                                }
                                &:focus {
                                    &::placeholder {
                                        color: transparent;
                                    }
                                }
                            }
                        }
                        .buttons-list {
                            .mat-mdc-button {
                                color: var(--whiteColor);
                                border-color: rgba(255, 255, 255, 0.09);
                                
                                &.active {
                                    border-color: var(--daxaColor);
                                }
                            }
                        }
                        .info-buttons-list {
                            .mat-mdc-button {
                                color: rgba(255, 255, 255, .50);

                                &:hover {
                                    color: var(--daxaColor);
                                }
                            }
                        }
                    }
                }
            }
            .mat-mdc-card-content {
                .apexcharts-xaxistooltip, .apexcharts-yaxistooltip {
                    box-shadow: unset;
                    color: var(--whiteColor);
                    background-color: var(--blackColor);
                }
                .apexcharts-tooltip {
                    box-shadow: unset;
                    background-color: var(--blackColor);

                    * {
                        color: rgba(255, 255, 255, .50);
                    }
                    .apexcharts-tooltip-title {
                        color: var(--whiteColor);
                        background-color: #131920;
                    }
                    .apexcharts-tooltip-series-group {
                        border-color: rgba(255, 255, 255, 0.09);
                        background-color: var(--blackColor) !important;
                    }
                }
                .apexcharts-tooltip-text-goals-value, .apexcharts-tooltip-text-y-value, .apexcharts-tooltip-text-z-value {
                    color: var(--whiteColor);
                }
                .apexcharts-tooltip-rangebar {
                    .series-name {
                        background-color: #131920;
                        color: var(--whiteColor) !important;
                    }
                    .category {
                        color: var(--whiteColor);
                    }
                }
                .apexcharts-gridline, .apexcharts-xaxis-tick, .apexcharts-xaxis line {
                    stroke: rgba(255, 255, 255, .2);
                }
                .apexcharts-grid-borders {
                    line {
                        stroke: rgba(255, 255, 255, .2);
                    }
                }
                .apexcharts-pie-series {
                    path {
                        stroke: #1b232d;
                    }
                }
                .apexcharts-grid-row {
                    fill: transparent;
                }
                .apexcharts-pie {
                    line, circle {
                        stroke: rgba(255, 255, 255, .2);
                    }
                }
                .apexcharts-title-text {
                    fill: var(--whiteColor);
                }
                .apexcharts-menu-icon, .apexcharts-pan-icon, .apexcharts-reset-icon, .apexcharts-selection-icon, .apexcharts-toolbar-custom-icon, .apexcharts-zoom-icon, .apexcharts-zoomin-icon, .apexcharts-zoomout-icon {
                    color: var(--whiteColor);

                    svg {
                        fill: var(--whiteColor);
                    }
                }
                .apexcharts-menu {
                    border-color: var(--blackColor);
                    background-color: var(--blackColor);
                }
                .apexcharts-radialbar-track {
                    path {
                        stroke: rgba(255, 255, 255, 0.09);
                    }
                }
                .apexcharts-text {
                    &.apexcharts-datalabel-value {
                        fill: var(--whiteColor);
                    }
                }
                .apexcharts-annotation-rect, .apexcharts-area-series .apexcharts-area, .apexcharts-area-series .apexcharts-series-markers .apexcharts-marker.no-pointer-events, .apexcharts-gridline, .apexcharts-line, .apexcharts-line-series .apexcharts-series-markers .apexcharts-marker.no-pointer-events, .apexcharts-point-annotation-label, .apexcharts-radar-series path, .apexcharts-radar-series line, .apexcharts-radar-series polygon, .apexcharts-toolbar svg, .apexcharts-tooltip .apexcharts-marker, .apexcharts-xaxis-annotation-label, .apexcharts-yaxis-annotation-label, .apexcharts-zoom-rect {
                    stroke: rgba(255, 255, 255, 0.09);
                }
                .NgxEditor__Wrapper {
                    border-color: rgba(255, 255, 255, 0.09);

                    .NgxEditor__Content {
                        color: var(--whiteColor);
                        
                        .NgxEditor__Placeholder {
                            &::before {
                                color: rgba(255, 255, 255, .50);
                            }
                        }
                    }
                    .NgxEditor {
                        background-color: transparent;
                    }
                    .NgxEditor__MenuItem {
                        .NgxEditor__MenuItem--IconContainer {
                            svg {
                                fill: var(--whiteColor);
                            }
                        }
                        &:hover {
                            background-color: var(--blackColor);
                        }
                    }
                    .NgxEditor__Dropdown {
                        &:hover {
                            background-color: var(--blackColor);
                        }
                        .NgxEditor__Dropdown--DropdownMenu {
                            background-color: var(--blackColor);
                        }
                    }
                    .NgxEditor__Popup {
                        background-color: var(--blackColor);
                    }
                    .NgxEditor__MenuBar {
                        background-color: #131920;
                        border-color: rgba(255, 255, 255, 0.09);
                    }
                    .NgxEditor__Seperator {
                        border-color: rgba(255, 255, 255, 0.09);
                    }
                    .NgxEditor__Popup {
                        .NgxEditor__Popup--FormGroup {
                            input[type=text], input[type=url], input[type=href] {
                                border-color: rgba(255, 255, 255, 0.09);
                            }
                        }
                    }
                }
                .mat-mdc-table {
                    .mat-mdc-header-row {
                        color: var(--whiteColor);
                    }
                    .mat-mdc-header-cell {
                        background-color: #131920;
                        color: var(--whiteColor);
                    }
                    .mat-mdc-row {
                        color: var(--whiteColor);
                    }
                    .mat-mdc-cell {
                        background-color: #1b232d;
                        color: rgba(255, 255, 255, .50);
                        border-color: rgba(255, 255, 255, 0.09);
                    }
                    .mat-mdc-footer-row {
                        color: var(--whiteColor);
                        
                        .mdc-data-table__cell {
                            border-color: rgba(255, 255, 255, 0.09);
                        }
                    }
                    .mat-mdc-no-data-row {
                        td {
                            border-color: rgba(255, 255, 255, 0.09);
                        }
                    }
                    .action-info {
                        .mat-mdc-button {
                            .mdc-button__label {
                                color: var(--daxaColor);
                            }
                            &:not(:first-child) {
                                .mdc-button__label {
                                    color: rgba(255, 255, 255, .50);
                                }
                            }
                        }
                    }
                    &.expandable-rows {
                        .mat-mdc-cell {
                            border-color: rgba(255, 255, 255, 0.09);
                        }
                        tr {
                            &.example-element-row {
                                &:not(.example-expanded-row) {
                                    &:hover {
                                        td {
                                            background: var(--blackColor);
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                .file-uploader {
                    border-color: rgba(255, 255, 255, 0.09);

                    .upload-input {
                        color: rgba(255, 255, 255, .50);

                        .upload-text {
                            b {
                                color: var(--whiteColor);
                            }
                        }
                        &:hover {
                            color: var(--daxaColor);
                        }
                    }
                    .icon {
                        border-color: rgba(255, 255, 255, 0.2);
                    }
                    file-upload-icon {
                        border-color: rgba(255, 255, 255, 0.2);
                    }
                    .remove-btn {
                        svg {
                            fill: var(--whiteColor);
                        }
                    }
                    .file-info {
                        color: var(--whiteColor);
                    }
                    .remove-btn {
                        color: rgba(255, 255, 255, .50);
                    }
                }
                .table-responsive {
                    &::-webkit-scrollbar-track {
                        background-color: rgba(255, 255, 255, .10);
                    }
                    &::-webkit-scrollbar-thumb {
                        background: var(--blackColor);
                    }
                }
            }
        }
    }

    // Pagination
    .mat-mdc-paginator {
        --mat-paginator-disabled-icon-color: rgba(255, 255, 255, 0.12);
        
        .mat-mdc-paginator-outer-container {
            .mat-mdc-paginator-container {
                .mat-mdc-paginator-page-size-label {
                    color: rgba(255, 255, 255, .50);
                }
                .mat-mdc-select-value-text {
                    color: var(--whiteColor);
                }
                .mat-mdc-select-arrow {
                    color: rgba(255, 255, 255, .50);
                }
            }
        }
        .mat-mdc-paginator-range-actions {
            .mat-mdc-paginator-range-label {
                color: rgba(255, 255, 255, .50);
            }
            .mat-mdc-icon-button {
                border-color: rgba(255, 255, 255, 0.09);
                color: rgba(255, 255, 255, .50);

                .mat-mdc-paginator-icon {
                    fill: rgba(255, 255, 255, .50);
                }
                &[disabled] {
                    .mat-mdc-paginator-icon {
                        fill: var(--mat-paginator-disabled-icon-color);
                    }
                }
            }
        }
    }
    .pagination-list {
        --border-color: rgba(255, 255, 255, 0.09);
        --pagination-active-color: #1b232d;
        --tertiary-bg: var(--blackColor);
        --body-bg: #1b232d;
    }
    .pagination-card {
        .pagination {
            .pagination-item {
                .mat-mdc-button {
                    background-color: #1b232d;
                    color: rgba(255, 255, 255, .50);
                    border-color: rgba(255, 255, 255, 0.09);
    
                    &.active {
                        border-color: var(--daxaColor);
                        background-color: var(--daxaColor);
                    }
                }
            }
        }
    }

    // Mat Checkbox
    .mat-mdc-checkbox {
        --mdc-form-field-label-text-color: rgba(255, 255, 255, 0.87);
        --mdc-checkbox-unselected-icon-color: rgba(255, 255, 255, 0.25);
        --mdc-checkbox-unselected-hover-icon-color: rgba(255, 255, 255, 0.50);
        --mat-checkbox-label-text-color: var(--whiteColor) !important;
        --mat-checkbox-disabled-label-color: rgba(255, 255, 255, 0.20) !important;
    }

    // Breadcrumb
    .breadcrumb-card {
        .breadcrumb {
            .breadcrumb-item {
                color: rgba(255, 255, 255, .50);
                
                a {
                    color: rgba(255, 255, 255, .50);
    
                    &:hover {
                        color: var(--daxaColor);
                    }
                }
                &:before {
                    opacity: .50;
                }
                &:last-child {
                    color: var(--whiteColor);
                }
            }
        }
    }
    .d-breadcrumb {
        --secondary-color: rgba(255, 255, 255, .50);
    }

    // Mat Button
    .mdc-button {
        --mdc-outlined-button-outline-color: rgba(255, 255, 255, 0.12);
        --mdc-text-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
        --mdc-protected-button-disabled-container-color: rgba(255, 255, 255, 0.12);
        --mdc-protected-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
        --mdc-protected-button-container-elevation-shadow: 0px 3px 1px -2px rgba(255, 255, 255, 0.2), 0px 2px 2px 0px rgba(255, 255, 255, 0.14), 0px 1px 5px 0px rgba(255, 255, 255, 0.12);
        --mdc-outlined-button-disabled-outline-color: rgba(255, 255, 255, 0.12);
        --mdc-outlined-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
        --mdc-filled-button-disabled-label-text-color: rgba(255, 255, 255, 0.38);
        --mdc-filled-button-disabled-container-color: rgba(255, 255, 255, 0.12);

        &.mat-unthemed {
            --mdc-protected-button-label-text-color: var(--whiteColor);
            --mdc-protected-button-container-color: black;
            --mdc-text-button-label-text-color: var(--whiteColor);
            --mdc-outlined-button-label-text-color: var(--whiteColor);
            --mat-outlined-button-state-layer-color: var(--whiteColor);
            --mdc-filled-button-container-color: black;
            --mdc-filled-button-label-text-color: var(--whiteColor);

            &.daxa {
                --mdc-text-button-label-text-color: var(--daxaColor);
                --mdc-protected-button-container-color: var(--daxaColor);
                --mdc-outlined-button-label-text-color: var(--daxaColor);
                --mat-outlined-button-state-layer-color: var(--daxaColor);
                --mdc-filled-button-container-color: var(--daxaColor);
            }
        }
    }
    .mat-mdc-icon-button {
        --mdc-icon-button-disabled-icon-color: rgba(255, 255, 255, 0.38);
    }
    .mdc-fab {
        --mat-fab-disabled-state-foreground-color: rgba(255, 255, 255, 0.38);
        --mat-fab-disabled-state-container-color: rgba(255, 255, 255, 0.12);
    }

    // Mat Button Toggle
    .mat-button-toggle-group {
        --mat-standard-button-toggle-divider-color: rgba(255, 255, 255, 0.09);
        --mat-standard-button-toggle-text-color: rgba(255, 255, 255, 0.87);
        --mat-standard-button-toggle-background-color: #1b232d;
        --mat-standard-button-toggle-selected-state-text-color: rgba(255, 255, 255, 0.87);
        --mat-standard-button-toggle-selected-state-background-color: black;
        --mat-standard-button-toggle-disabled-state-text-color: rgba(255, 255, 255, 0.26);
        --mat-standard-button-toggle-disabled-state-background-color: black;
        --mat-legacy-button-toggle-text-color: rgba(255, 255, 255, 0.38);
        --mat-legacy-button-toggle-selected-state-text-color: rgba(255, 255, 255, 0.54);
        --mat-legacy-button-toggle-selected-state-background-color: black;
    }

    // Blockquotes
    .blockquote-footer {
        color: rgba(255, 255, 255, .50);
    }

    // Mat Tree
    .mat-tree {
        --mat-tree-container-background-color: #1b232d;
        --mat-tree-node-text-color: rgba(255, 255, 255, 0.87);
    }

    // Carousel
    .owl-theme {
        .owl-dots {
            .owl-dot {
                span {
                    background-color: var(--blackColor);
                }
                &:hover, &.active {
                    span {
                        background: var(--daxaColor);
                    }
                }
            }
        }
        .owl-nav {
            [class*=owl-] {
                color: var(--whiteColor);
                background-color: var(--blackColor);
                
                &:hover {
                    color: var(--whiteColor);
                    background: var(--daxaColor);
                }
            }
        }
    }

    // Mat Chips
    .mat-mdc-standard-chip {
        --mdc-chip-disabled-label-text-color: var(--whiteColor);
        --mdc-chip-label-text-color: var(--whiteColor);
        --mdc-chip-with-icon-icon-color: var(--whiteColor);
        --mdc-chip-with-icon-disabled-icon-color: var(--whiteColor);
        --mdc-chip-with-icon-selected-icon-color: var(--whiteColor);
        --mdc-chip-with-trailing-icon-disabled-trailing-icon-color: var(--whiteColor);
        --mdc-chip-with-trailing-icon-trailing-icon-color: var(--whiteColor);
        --mdc-chip-elevated-container-color: #131920;
        --mdc-chip-elevated-disabled-container-color: #131920;
    }

    // Color Picker
    .color-picker {
        background-color: var(--blackColor);

        input {
            color: var(--whiteColor);
        }
        .hex-text {
            .box {
                div {
                    color: var(--whiteColor);
                }
            }
        }
    }

    // Mat Input
    .mat-mdc-form-field {
        --mdc-icon-button-icon-color: var(--whiteColor);
        --mdc-filled-text-field-input-text-color: var(--whiteColor);
        --mdc-filled-text-field-label-text-color: rgba(255, 255, 255, .50);
        --mdc-filled-text-field-hover-label-text-color: rgba(255, 255, 255, 0.6);
        --mdc-filled-text-field-disabled-container-color: #131920;
        --mdc-filled-text-field-disabled-input-text-color: rgba(255, 255, 255, 0.38);
        --mdc-filled-text-field-disabled-label-text-color: rgba(255, 255, 255, 0.38);
        --mdc-outlined-text-field-label-text-color: rgba(255, 255, 255, 0.6);
        --mat-select-enabled-trigger-text-color: rgba(255, 255, 255, 0.87);
        --mat-select-enabled-arrow-color: rgba(255, 255, 255, 0.54);

        input, textarea {
            background-color: transparent;
        }
        .mat-mdc-text-field-wrapper {
            border-color: rgba(255, 255, 255, 0.15);
        }
    }

    // Mat Calendar
    .mat-calendar {
        --mat-datepicker-toggle-icon-color: rgba(255, 255, 255, 0.54);
        --mat-datepicker-calendar-body-label-text-color: rgba(255, 255, 255, 0.54);
        --mat-datepicker-calendar-period-button-icon-color: rgba(255, 255, 255, 0.54);
        --mat-datepicker-calendar-navigation-button-icon-color: rgba(255, 255, 255, 0.54);
        --mat-datepicker-calendar-header-divider-color: rgba(255, 255, 255, 0.12);
        --mat-datepicker-calendar-header-text-color: var(--whiteColor);
        --mat-datepicker-calendar-date-today-outline-color: rgba(255, 255, 255, 0.38);
        --mat-datepicker-calendar-date-today-disabled-state-outline-color: rgba(255, 255, 255, 0.18);
        --mat-datepicker-calendar-date-text-color: rgba(255, 255, 255, 0.87);
        --mat-datepicker-calendar-date-disabled-state-text-color: rgba(255, 255, 255, 0.38);
        --mat-datepicker-calendar-date-preview-state-outline-color: rgba(255, 255, 255, 0.24);
        --mat-datepicker-range-input-separator-color: rgba(255, 255, 255, 0.87);
        --mat-datepicker-range-input-disabled-state-separator-color: rgba(255, 255, 255, 0.38);
        --mat-datepicker-range-input-disabled-state-text-color: rgba(255, 255, 255, 0.38);
        --mat-datepicker-calendar-container-text-color: rgba(255, 255, 255, 0.87);
    }

    // Mat Expansion
    .mat-expansion-panel {
        --mat-expansion-container-background-color: #131920;
        --mat-expansion-container-text-color: rgba(255, 255, 255, 0.87);
        --mat-expansion-header-text-color: rgba(255, 255, 255, 0.87);
        --mat-expansion-header-description-color: rgba(255, 255, 255, 0.54);
        --mat-expansion-header-indicator-color: rgba(255, 255, 255, 0.54);
        --mat-expansion-actions-divider-color: rgba(255, 255, 255, 0.12);
        --mat-expansion-header-hover-state-layer-color: rgba(255, 255, 255, 0.04);
        --mat-expansion-header-focus-state-layer-color: rgba(255, 255, 255, 0.04);
        --mat-expansion-header-disabled-state-text-color: rgba(255, 255, 255, 0.26);

        &:not([class*=mat-elevation-z]) {
            box-shadow: 0px 3px 1px -2px rgba(255, 255, 255, 0.2), 0px 2px 2px 0px rgba(255, 255, 255, 0.14), 0px 1px 5px 0px rgba(255, 255, 255, 0.12);
        }
    }

    // Mat Radio
    .mat-mdc-radio-button {
        --mdc-radio-unselected-icon-color: rgba(255, 255, 255, 0.2);
        --mdc-radio-unselected-hover-icon-color: rgba(255, 255, 255, 0.4);

        .mdc-form-field {
            color: var(--whiteColor);
        }
    }

    // Mat List
    .mat-accent {
        .mdc-list-item__start, .mdc-list-item__end {
            --mdc-radio-unselected-icon-color: rgba(255, 255, 255, 0.54);
            --mdc-radio-unselected-pressed-icon-color: rgba(255, 255, 255, 0.54);
        }
    }
    .mat-mdc-list-option {
        &.mat-accent {
            --mdc-checkbox-unselected-icon-color: rgba(255, 255, 255, 0.54);
            --mdc-checkbox-unselected-pressed-icon-color: rgba(255, 255, 255, 0.54);
        }
    }

    // Mat Progress Bar
    .mat-mdc-progress-bar {
        --mdc-linear-progress-track-color: rgba(255, 255, 255, 0.1);
    }

    // Mat Drawer
    .mat-drawer-container {
        --mat-sidenav-container-background-color: #1b232d;
        --mat-sidenav-content-background-color: var(--blackColor);
    }

    // Mat Slide Toggle
    .mat-mdc-slide-toggle {
        --mdc-switch-unselected-track-color: rgba(255, 255, 255, 0.2);
        --mdc-switch-selected-focus-track-color: rgba(255, 255, 255, 0.2);
        --mdc-switch-selected-hover-track-color: rgba(255, 255, 255, 0.2);
        --mdc-switch-selected-pressed-track-color: rgba(255, 255, 255, 0.2);
        --mdc-switch-selected-track-color: rgba(255, 255, 255, 0.2);
        --mdc-switch-unselected-hover-track-color: rgba(255, 255, 255, 0.4);
        --mdc-switch-unselected-focus-track-color: rgba(255, 255, 255, 0.4);
        --mdc-switch-unselected-pressed-track-color: rgba(255, 255, 255, 0.4);
        --mat-switch-track-outline-color: rgba(255, 255, 255, 0.1) !important;

        .mdc-label {
            color: var(--whiteColor);
        }
    }

    // Mat Tabs
    .mat-mdc-tab-group, .mat-mdc-tab-nav-bar {
        --mat-tab-header-disabled-ripple-color: rgba(255, 255, 255, 0.38);
        --mat-tab-header-inactive-label-text-color: rgba(255, 255, 255, 0.6);
        --mat-tab-header-inactive-focus-label-text-color: rgba(255, 255, 255, 0.6);
        --mat-tab-header-inactive-hover-label-text-color: rgba(255, 255, 255, 0.6);
    }

    // Mat Toolbar
    .mat-toolbar {
        --mat-toolbar-container-background-color: var(--blackColor);
    }

    // Popup
    .add-new-task-popup, .add-new-event-popup, .add-another-task-popup, .create-new-folder-popup {
        .popup-dialog {
            .daxa-card {
                .mat-mdc-card-header {
                    border-color: rgba(255, 255, 255, 0.09);
                }
            }
        }
    }

    // Mat Select
    .mat-mdc-select-panel {
        .mat-mdc-option {
            &.mdc-list-item {
                color: var(--whiteColor);
                
                &:hover {
                    color: var(--daxaColor);
                }
            }
        }
    }

    // Mat Menu
    .mat-mdc-menu-panel {
        background-color: #1b232d !important;
    
        .mat-mdc-menu-content {
            .mat-mdc-menu-item {
                color: var(--whiteColor);
                
                &:hover {
                    color: var(--daxaColor);
                }
            }
        }
    }

    // Mat Datepicker
    .mat-datepicker-content {
        .mat-datepicker-content-container {
            .mat-calendar {
                .mat-calendar-body-cell-content {
                    color: var(--whiteColor);
                }
                .mat-calendar-header {
                    .mat-calendar-previous-button, .mat-calendar-next-button {
                        background-color: #131920;
                    }
                    .mat-calendar-period-button {
                        background-color: #131920;
                        color: var(--whiteColor);
                    }
                }
            }
        }
    }

    // Mat Dialog
    .mat-mdc-dialog-container {
        .mat-mdc-dialog-actions {
            border-top-color: rgba(255, 255, 255, 0.20);
        }
        .mat-mdc-dialog-title {
            border-bottom-color: rgba(255, 255, 255, 0.20);
        }
    }

}
```

```scss
// _rtl.scss

.rtl-enabled {
    direction: rtl;
    text-align: right;

    // Default CSS
    .text-left {
        text-align: right !important;
    }
    .text-right {
        text-align: left !important;
    }

    // _utilities CSS
    .mr-15 {
        margin: {
            right: 0 !important;
            left: 15px !important;
        };
    }

    // Mat Card
    .mat-mdc-card {
        &.daxa-card {
            .mat-mdc-card-header {
                .mat-mdc-card-header-text {
                    .mat-mdc-card-title {
                        .search-box {
                            i {
                                left: auto;
                                right: 13px;
                            }
                            .input-search {
                                padding: {
                                    right: 40px;
                                    left: 15px;
                                };
                            }
                        }
                    }
                    .mat-mdc-card-subtitle {
                        .mat-mdc-button {
                            &.card-header-menu-btn {
                                padding: 0 0 0 18px;
        
                                &::after {
                                    left: -4px;
                                    right: auto;
                                }
                            }
                        }
                        .search-box {
                            i {
                                left: auto;
                                right: 13px;
                            }
                            .input-search {
                                padding: {
                                    left: 15px;
                                    right: 40px;
                                };
                            }
                        }
                        .daxa-badge {
                            padding: {
                                left: 5px;
                                right: 22.84px;
                            };
                            i {
                                left: auto;
                                right: 5px;
                            }
                        }
                        .buttons-list {
                            .mat-mdc-button {
                                padding: {
                                    left: 12px;
                                    right: 32px;
                                };
                                .mdc-button__label {
                                    i {
                                        left: auto;
                                        right: 10px;
                                    }
                                }
                                &:not(:first-child) {
                                    margin: {
                                        left: 0;
                                        right: 8px;
                                    };
                                }
                            }
                        }
                        .info-buttons-list {
                            .mat-mdc-button {
                                margin: {
                                    left: 0;
                                    right: 18px;
                                };
                                &:first-child {
                                    margin-right: 0;
                                }
                            }
                        }
                    }
                }
            }
            .mat-mdc-card-content {
                .apexcharts-canvas {
                    direction: ltr;
                    text-align: left;
                }
                .daxa-up-down-badge {
                    padding: {
                        left: 5px;
                        right: 22.84px;
                    };
                    i {
                        left: auto;
                        right: 5px;
                    }
                }
                .mat-mdc-table {
                    .mat-mdc-header-cell {
                        text-align: right;
                    }
                    .mat-mdc-cell {
                        text-align: right;
                    }
                    .mat-mdc-footer-row {
                        .mdc-data-table__cell {
                            text-align: right;
                        }
                    }
                    .action-info {
                        .mat-mdc-button {
                            &:not(:first-child) {
                                margin: {
                                    left: 0;
                                    right: 12px;
                                };
                            }
                        }
                    }
                }
            }
        }
    }

    // Pagination
    .mat-mdc-paginator {
        .mat-mdc-paginator-outer-container {
            .mat-mdc-paginator-container {
                .mat-mdc-form-field {
                    margin: 0 10px 0 0;
                }
                .mat-mdc-select-arrow-wrapper {
                    margin: {
                        left: 0;
                        right: 5px;
                    };
                }
            }
        }
        .mat-mdc-paginator-range-actions {
            .mat-mdc-paginator-range-label {
                margin: 0 0 0 15px;
            }
            .mat-mdc-icon-button {
                margin: {
                    left: 0;
                    right: 5px;
                };
                svg {
                    transform: scaleX(-1);
                }
            }
        }
    }
    .pagination-card {
        .pagination {
            .pagination-item {
                &:first-child {
                    margin: {
                        left: 3px;
                        right: 0;
                    };
                }
                &:last-child {
                    margin: {
                        right: 3px;
                        left: 0;
                    };
                }
            }
        }
    }
    
    // Mat Form Field
    .mat-mdc-form-field {
        text-align: right;
    }
    .mat-mdc-form-field-has-icon-suffix {
        .mat-mdc-text-field-wrapper {
            padding: {
                left: 0;
                right: 15px;
            };
        }
    }

    // Mat Progress
    .mat-mdc-progress-bar {
        text-align: right;
        
        .mdc-linear-progress__bar, .mdc-linear-progress__bar-inner {
            right: 0;
        }
        .mdc-linear-progress__bar {
            transform-origin: top right;
        }
    }

    // Owl Carousel
    .owl-carousel {
        direction: ltr;
        text-align: left;
        
        .owl-item {
            direction: rtl;
            text-align: right;
        }
    }

    // Breadcrumb
    .breadcrumb-card {
        .breadcrumb {
            padding-right: 0;

            .breadcrumb-item {
                a {
                    padding: {
                        left: 0;
                        right: 20px;
                    };
                    i {
                        left: auto;
                        right: 0;
                    }
                }
                &:before {
                    left: -14px;
                    right: auto;
                }
                &:first-child {
                    margin: {
                        right: 0;
                        left: 12px;
                    };
                }
                &:last-child {
                    margin: {
                        left: 0;
                        right: 12px;
                    };
                }
            }
        }
    }
    .d-breadcrumb-item {
        &+.d-breadcrumb-item {
            padding: {
                left: 0;
                right: var(--breadcrumb-item-padding-x);
            };
            &::before {
                float: right;
                padding: {
                    right: 0;
                    left: var(--breadcrumb-item-padding-x);
                };
            }
        }
    }

    // Mat Stepper
    .mat-horizontal-stepper-header {
        .mat-step-icon {
            margin: {
                right: 0;
                left: 8px;
            };
        }
    }
    .mat-vertical-stepper-header {
        .mat-step-icon {
            margin: {
                right: 0;
                left: 12px;
            };
        }
    }

    // Mat Tab
    .example-tab-icon {
        margin: {
            right: 0 !important;
            left: 8px;
        };
    }

    // Mat Slider
    .mat-mdc-slider {
        direction: ltr;
        text-align: left;
    }

    // Mat Slide Toggle
    .mat-mdc-slide-toggle {
        .mdc-label {
            margin: {
                left: 0;
                right: 5px;
            };
            padding: {
                left: 0;
                right: 4px;
            };
        }
    }

    // Mat Radio
    .mat-mdc-radio-button {
        .mdc-label {
            padding: {
                left: 0;
                right: 7px;
            };
        }
    }

    // Mat Chips
    .mdc-evolution-chip--with-avatar {
        &.mdc-evolution-chip--with-primary-graphic {
            .mdc-evolution-chip__action--primary {
                padding: {
                    right: 0;
                    left: 12px;
                };
            }
            .mdc-evolution-chip__graphic {
                padding: {
                    left: 8px;
                    right: 4px;
                };
            }
        }
    }
    .mat-mdc-standard-chip {
        &.mdc-evolution-chip--with-trailing-action {
            .mdc-evolution-chip__action--primary {
                padding: {
                    left: 0;
                    right: 12px;
                };
            }
        }
        &.mdc-evolution-chip--with-primary-graphic {
            .mdc-evolution-chip__action--primary {
                padding: {
                    left: 12px;
                    right: 0;
                };
            }
        }
    }

}

/* Max width 767px */
@media only screen and (max-width : 767px) {

    .rtl-enabled {

        // Mat Card
        .mat-mdc-card {
            &.daxa-card {
                .mat-mdc-card-header {
                    .mat-mdc-card-header-text {
                        .mat-mdc-card-subtitle {
                            .mat-mdc-button {
                                &.card-header-menu-btn {
                                    padding: 0 0 0 15px;
                                }
                            }
                            .buttons-list {
                                .mat-mdc-button {
                                    margin: {
                                        right: 0;
                                        left: 8px;
                                    };
                                }
                            }
                            .info-buttons-list {
                                .mat-mdc-button {
                                    margin: {
                                        left: 0;
                                        right: 15px;
                                    };
                                }
                            }
                        }
                    }
                }
            }
        }

        // Pagination
        .mat-mdc-paginator {
            .mat-mdc-paginator-outer-container {
                .mat-mdc-paginator-container {
                    .mat-mdc-form-field {
                        margin: 0 5px 0 0;
                    }
                }
            }
            .mat-mdc-paginator-range-actions {
                .mat-mdc-paginator-range-label {
                    margin: 0 0 0 10px;
                }
            }
        }

    }

}

/* Min width 576px to Max width 767px */
@media only screen and (min-width : 576px) and (max-width : 767px) {}

/* Min width 768px to Max width 991px */
@media only screen and (min-width : 768px) and (max-width : 991px) {}

/* Min width 992px to Max width 1199px */
@media only screen and (min-width : 992px) and (max-width : 1199px) {}

/* Min width 1200px to Max width 1399px */
@media only screen and (min-width: 1200px) and (max-width: 1399px) {}

/* Min width 1600px */
@media only screen and (min-width: 1600px) {}
```

```scss
// _typography.scss
// Mat Body
.mat-body, .mat-body-2, .mat-typography .mat-body, .mat-typography .mat-body-2, .mat-typography {
    letter-spacing: normal;
    color: var(--blackColor);
    font: unset;
    font: {
        weight: 400;
        size: var(--fontSize);
        family: var(--fontFamily);
    };
}

// Mat Paragraph
.mat-body p, .mat-body-2 p, .mat-typography .mat-body p, .mat-typography .mat-body-2 p, .mat-typography p {
    font-size: var(--fontSize);
    color: var(--bodyColor);
    line-height: 1.8;
    margin: {
        bottom: 15px;
        top: 0;
    };
    &:last-child {
        margin-bottom: 0;
    }
}

// Mat Heading
.mat-h1, .mat-headline-5, .mat-typography .mat-h1, .mat-typography .mat-headline-5, .mat-typography h1, .h1, .display-1 {
    color: var(--blackColor);
    letter-spacing: normal;
    font: unset;
    font: {
        size: 38px;
        weight: 500;
        family: var(--fontFamily);
    };
    margin: {
        top: 0;
        bottom: 15px;
    };
}
.mat-h2, .mat-headline-6, .mat-typography .mat-h2, .mat-typography .mat-headline-6, .mat-typography h2, .h2, .display-2 {
    color: var(--blackColor);
    letter-spacing: normal;
    font: unset;
    font: {
        size: 30px;
        weight: 500;
        family: var(--fontFamily);
    };
    margin: {
        top: 0;
        bottom: 15px;
    };
}
.mat-h3, .mat-subtitle-1, .mat-typography .mat-h3, .mat-typography .mat-subtitle-1, .mat-typography h3, .h3, .display-3 {
    color: var(--blackColor);
    letter-spacing: normal;
    font: unset;
    font: {
        size: 26px;
        weight: 500;
        family: var(--fontFamily);
    };
    margin: {
        top: 0;
        bottom: 15px;
    };
}
.mat-h4, .mat-body-1, .mat-typography .mat-h4, .mat-typography .mat-body-1, .mat-typography h4, .h4, .display-4 {
    color: var(--blackColor);
    letter-spacing: normal;
    font: unset;
    font: {
        size: 22px;
        weight: 500;
        family: var(--fontFamily);
    };
    margin: {
        top: 0;
        bottom: 15px;
    };
}
.mat-h5, .mat-typography .mat-h5, .mat-typography h5, .h5, .display-5 {
    color: var(--blackColor);
    letter-spacing: normal;
    font: unset;
    font: {
        size: 18px;
        weight: 500;
        family: var(--fontFamily);
    };
    margin: {
        top: 0;
        bottom: 15px;
    };
}
.mat-h6, .mat-typography .mat-h6, .mat-typography h6, .h6, .display-6 {
    color: var(--blackColor);
    letter-spacing: normal;
    font: unset;
    font: {
        size: 14px;
        weight: 500;
        family: var(--fontFamily);
    };
    margin: {
        top: 0;
        bottom: 15px;
    };
}

// Blockquotes
.blockquote {
    margin-bottom: 1rem;
    font-size: 1.25rem;

    &>:last-child {
        margin-bottom: 0;
    }
}
blockquote {
    margin: 0 0 1rem;
}
.blockquote-footer {
    font-size: .875em;
    color: #6c757d;
    margin: {
        top: -.5rem;
        bottom: 1rem;
    };
    &::before {
        content: "— ";
        margin-right: 3px;
    }
}

// Mat Card
.mat-mdc-card {
    &.daxa-card {
        padding: 20px;
        box-shadow: unset;

        .mat-mdc-card-header {
            margin-bottom: 20px;
            display: block;
            padding: 0;

            .mat-mdc-card-header-text {
                justify-content: space-between;
                align-items: center;
                display: flex;

                .mat-mdc-card-title {
                    line-height: 1.3;
                    
                    .search-box {
                        width: 350px;
            
                        i {
                            transform: translateY(-50%);
                            color: var(--blackColor);
                            position: absolute;
                            font-size: 18px;
                            left: 13px;
                            top: 50%;
                        }
                        .input-search {
                            height: 40px;
                            font-size: 14px;
                            border-radius: 3px;
                            background: #f4f6fc;
                            color: var(--blackColor);
                            padding: {
                                left: 40px;
                                right: 15px;
                            };
                            &::placeholder {
                                font-weight: 300;
                                color: var(--bodyColor);
                                transition: var(--transition);
                            }
                            &:focus {
                                &::placeholder {
                                    color: transparent;
                                }
                            }
                        }
                    }
                    .add-new-btn {
                        &.mat-mdc-button {
                            padding: 0;
                            height: auto;
                            min-width: auto;
                            font: {
                                size: var(--fontSize) !important;
                                weight: normal;
                            };
                            &:not(:disabled) {
                                color: var(--daxaColor);
                            }
                        }
                    }
                }
                .mat-mdc-card-subtitle {
                    display: flex;
                    line-height: 1.3;
                    align-items: center;
                    
                    .mat-mdc-button {
                        &.card-header-menu-btn {
                            height: auto;
                            min-width: auto;
                            padding: 0 18px 0 0;
                            color: var(--blackColor);
                            font-size: 15px !important;
    
                            &::after {
                                top: 50%;
                                right: -4px;
                                content: "\ea4e";
                                margin-top: -.5px;
                                position: absolute;
                                color: var(--daxaColor);
                                transform: translateY(-50%);
                                font-family: remixicon !important;
                            }
                        }
                        &.card-header-link-btn {
                            padding: 0;
                            height: auto;
                            min-width: auto;
                            color: var(--blackColor);
                            font-size: 15px !important;
                        }
                    }
                    .search-box {
                        width: 360px;
            
                        i {
                            transform: translateY(-50%);
                            color: var(--blackColor);
                            position: absolute;
                            font-size: 18px;
                            left: 13px;
                            top: 50%;
                        }
                        .input-search {
                            height: 40px;
                            font-size: 14px;
                            border-radius: 3px;
                            background: #f4f6fc;
                            color: var(--blackColor);
                            padding: {
                                left: 40px;
                                right: 15px;
                            };
                            &::placeholder {
                                font-weight: 300;
                                color: var(--bodyColor);
                                transition: var(--transition);
                            }
                            &:focus {
                                &::placeholder {
                                    color: transparent;
                                }
                            }
                        }
                    }
                    .daxa-badge {
                        background: rgba(46, 212, 126, 0.10);
                        border: 1px solid var(--successColor);
                        padding: 1px 5px 1px 22.84px;
                        color: var(--successColor);
                        border-radius: 2px;
                        font-size: 14px;

                        i {
                            top: 50%;
                            left: 5px;
                            font-size: 14px;
                            position: absolute;
                            transform: translateY(-50%);
                        }
                        &.down {
                            color: var(--dangerColor);
                            border-color: var(--dangerColor);
                            background: rgba(231, 76, 60, 0.10);
                        }
                    }
                    .buttons-list {
                        .mat-mdc-button {
                            height: auto;
                            min-width: auto;
                            position: relative;
                            border-radius: 2px;
                            display: inline-block;
                            color: var(--blackColor);
                            font-size: 14px !important;
                            padding: 5px 12px 5px 32px;
                            border: 1px solid #e0e0e0;

                            .mdc-button__label {
                                position: unset;

                                i {
                                    top: 50%;
                                    left: 10px;
                                    font-size: 16px;
                                    position: absolute;
                                    color: var(--daxaColor);
                                    transform: translateY(-50%);
                                }
                            }
                            &.active {
                                color: var(--whiteColor);
                                border-color: var(--daxaColor);
                                background-color: var(--daxaColor);

                                .mdc-button__label {
                                    i {
                                        color: var(--whiteColor) !important;
                                    }
                                }
                            }
                            &:not(:first-child) {
                                margin-left: 8px;
                            }
                        }
                    }
                    .info-buttons-list {
                        .mat-mdc-button {
                            padding: 0;
                            height: auto;
                            min-width: auto;
                            margin-left: 18px;
                            display: inline-block;
                            color: var(--bodyColor);
                            transition: var(--transition);

                            i {
                                font-size: 18px;
                            }
                            &:hover {
                                color: var(--daxaColor);
                            }
                            &:first-child {
                                margin-left: 0;
                            }
                        }
                    }
                    .add-new-btn {
                        &.mat-mdc-button {
                            padding: 0;
                            height: auto;
                            min-width: auto;
                            font: {
                                size: var(--fontSize) !important;
                                weight: normal;
                            };
                            &:not(:disabled) {
                                color: var(--daxaColor);
                            }
                        }
                    }
                }
            }
        }
        .mat-mdc-card-content {
            padding: 0;

            .apexcharts-text {
                tspan {
                    font-family: var(--fontFamily);
                }
            }
            .apexcharts-legend-text, .apexcharts-title-text {
                font-family: var(--fontFamily) !important;
            }
            .apexcharts-legend-marker {
                margin-right: 7px;
                border-radius: 0 !important;
            }
            .apexcharts-xaxistooltip, .apexcharts-yaxistooltip {
                border: 0;
                color: var(--blackColor);
                background-color: var(--whiteColor);
                box-shadow: 0px 4px 34px rgba(101, 96, 240, 0.1);

                .apexcharts-xaxistooltip-text {
                    font: {
                        weight: 500;
                        size: 14px !important;
                        family: var(--fontFamily) !important;
                    };
                }
                &::after, &::before {
                    display: none;
                }
            }
            .apexcharts-tooltip {
                box-shadow: 0px 0px 24px 0px rgba(71, 85, 105, 0.10);
                background-color: var(--whiteColor);
                border: 0;

                * {
                    color: var(--bodyColor);
                    font: {
                        size: 14px !important;
                        family: var(--fontFamily) !important;
                    };
                }
                .apexcharts-tooltip-title {
                    border-bottom: 0;
                    margin-bottom: 0;
                    color: var(--blackColor);
                    padding: 9px 35px 9px 12px;
                    background-color: #e7effd;
                    font-size: var(--fontSize) !important;
                }
                .apexcharts-tooltip-series-group {
                    padding: 9px 35px 9px 12px;
                    border-bottom: 1px dashed #e0e0e0;
                    background-color: var(--whiteColor) !important;

                    &:last-child {
                        border-bottom: 0;
                    }
                }
            }
            .apexcharts-tooltip-y-group {
                padding: 0;
            }
            .apexcharts-tooltip-text-goals-value, .apexcharts-tooltip-text-y-value, .apexcharts-tooltip-text-z-value {
                color: var(--blackColor);
                font-weight: 500;
                margin-left: 0;
            }
            .apexcharts-tooltip-marker {
                border-radius: 0;
                margin-right: 6px;
            }
            .apexcharts-tooltip-rangebar {
                padding: 0;

                .series-name {
                    margin-bottom: 0;
                    padding: 9px 35px 9px 12px;
                    background-color: #e7effd;
                    color: var(--blackColor) !important;
                    font: {
                        weight: 500;
                        size: var(--fontSize) !important;
                    };
                }
                .category {
                    font-weight: 500;
                    color: var(--blackColor);
                }
                div {
                    &:nth-child(2) {
                        padding: 9px 35px 9px 12px;
                    }
                }
            }
            .apexcharts-datalabel, .apexcharts-datalabel-label, .apexcharts-datalabel-value, .apexcharts-datalabels, .apexcharts-pie-label, .apexcharts-yaxis-title-text, .apexcharts-subtitle-text, .apexcharts-text {
                font-family: var(--fontFamily) !important;
            }
            .NgxEditor__Wrapper {
                border-radius: 5px;
                border-color: #dae0ec;

                .NgxEditor__Content {
                    padding: 16px;

                    p {
                        margin-bottom: 15px;

                        &:last-child {
                            margin-bottom: 0;
                        }
                    }
                    .NgxEditor__Placeholder {
                        &::before {
                            color: var(--bodyColor);
                        }
                    }
                }
                .NgxEditor {
                    border-radius: 5px;
                    min-height: 180px;
                }
                .NgxEditor__MenuItem {
                    .NgxEditor__MenuItem--IconContainer {
                        cursor: pointer;

                        svg {
                            fill: var(--blackColor);
                        }
                    }
                    &.NgxEditor__MenuItem--Active, .NgxEditor__MenuItem--Active {
                        background-color: var(--daxaColor);
                        color: var(--whiteColor);

                        svg {
                            fill: var(--whiteColor);
                        }
                    }
                }
                .NgxEditor__Dropdown {
                    cursor: pointer;

                    .NgxEditor__Dropdown--Selected, .NgxEditor__Dropdown--Open {
                        color: var(--whiteColor);
                        background-color: var(--daxaColor);
                    }
                }
                .NgxEditor__MenuItem--Button {
                    border: 0;
                    cursor: pointer;
                    border-radius: 3px;
                    color: var(--whiteColor);
                    font-size: 14px !important;
                    background-color: var(--dangerColor);
                }
                .NgxEditor__MenuBar {
                    padding: 0;
                    border-color: #dae0ec;
                    border-radius: 5px 5px 0 0;
                }
                .NgxEditor__Seperator {
                    border-color: #dae0ec;
                }
                .NgxEditor__Popup {
                    .NgxEditor__Popup--Form {
                        button {
                            border: 0;
                            cursor: pointer;
                            border-radius: 3px;
                            color: var(--whiteColor);
                            background-color: var(--daxaColor);
                        }
                    }
                    .NgxEditor__Popup--FormGroup {
                        input[type=text], input[type=url], input[type=href] {
                            border: 1px solid #dae0ec;
                            outline: 0 !important;
                            font-size: 14px;
                        }
                        label {
                            font-size: 14px;
                            cursor: pointer;

                            input {
                                position: relative;
                                top: 1px;
                            }
                        }
                    }
                }
            }
            .table-responsive {
                overflow-x: auto;
                -webkit-overflow-scrolling: touch;
                
                .mdc-data-table__table {
                    overflow: hidden;
                }
                &::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }
                &::-webkit-scrollbar-track {
                    background-color: var(--whiteColor);
                }
                &::-webkit-scrollbar-thumb {
                    background: #ebebeb;
                }
            }
            .mat-mdc-table {
                background-color: transparent;
                box-shadow: unset;
                width: 100%;

                .mat-mdc-header-row {
                    height: auto;
                    line-height: normal;
                    color: var(--blackColor);
                    font: {
                        family: var(--fontFamily);
                        size: var(--fontSize);
                        weight: 500;
                    };
                }
                .mat-mdc-header-cell {
                    background-color: #e7effd;
                    color: var(--blackColor);
                    letter-spacing: normal;
                    line-height: initial;
                    white-space: nowrap;
                    text-align: left;
                    overflow: unset;
                    padding: 20px;
                    border: none;
                }
                .mdc-data-table__content, .mat-mdc-row {
                    line-height: initial;
                    font: {
                        family: var(--fontFamily);
                        size: var(--fontSize);
                        weight: normal;
                    };
                }
                .mat-mdc-row {
                    height: auto;
                    color: var(--blackColor);
                }
                .mat-mdc-cell {
                    background-color: var(--whiteColor);
                    border-bottom: 1px dashed #e0e0e0;
                    color: var(--bodyColor);
                    letter-spacing: normal;
                    line-height: initial;
                    white-space: nowrap;
                    text-align: left;
                    overflow: unset;
                    padding: 20px;
                }
                .mat-mdc-footer-row {
                    color: var(--blackColor);
                    letter-spacing: normal;
                    line-height: initial;
                    height: auto;
                    font: {
                        family: var(--fontFamily);
                        size: var(--fontSize);
                        weight: normal;
                    };
                    .mdc-data-table__cell {
                        border-bottom: 1px dashed #e0e0e0;
                        letter-spacing: normal;
                        line-height: initial;
                        white-space: nowrap;
                        text-align: left;
                        overflow: unset;
                        padding: 20px;
                    }
                }
                .mat-mdc-no-data-row {
                    td {
                        padding: 20px;
                        border-bottom: 1px dashed #e0e0e0;
                    }
                }
                .mat-mdc-checkbox {
                    top: -1.6px;
                    
                    .mdc-checkbox {
                        padding: 0;
                        margin: 0;

                        .mdc-checkbox__native-control {
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            width: 100%;
                            height: 100%;
                        }
                        .mdc-checkbox__background {
                            top: 0;
                            left: 0;
                        }
                        .mat-mdc-checkbox-ripple, .mdc-checkbox__ripple {
                            border-radius: 2px;
                        }
                        .mat-mdc-checkbox-touch-target {
                            width: 100%;
                            height: 100%;
                        }
                    }
                }
                .action-info {
                    display: flex;
                    align-items: center;
                    justify-content: end;

                    .mat-mdc-button {
                        padding: 0;
                        width: auto;
                        height: auto;
                        line-height: 1;
                        min-width: auto;
                        border-radius: 0;

                        .mdc-button__label {
                            color: var(--daxaColor);
                            transition: var(--transition);

                            i {
                                font-size: 16px;
                            }
                        }
                        &:not(:first-child) {
                            margin-left: 12px;

                            .mdc-button__label {
                                color: var(--bodyColor);
                            }
                        }
                    }
                }
                .daxa-badge {
                    font-size: 15px;
                    border-radius: 3px;
                    padding: 3px 10.24px;

                    &.shipped {
                        color: var(--daxaColor);
                        background: rgba(15, 121, 243, 0.10);
                    }
                    &.pending {
                        color: var(--warningColor);
                        background: rgba(241, 179, 28, 0.10);
                    }
                    &.confirmed {
                        color: var(--successColor);
                        background: rgba(46, 212, 126, 0.10);
                    }
                    &.rejected {
                        color: var(--dangerColor);
                        background: rgba(231, 76, 60, 0.10);
                    }
                    &.new {
                        color: var(--successColor);
                        background: rgba(46, 212, 126, 0.10);
                    }
                    &.in-progress {
                        color: var(--warningColor);
                        background: rgba(241, 179, 28, 0.10);
                    }
                    &.won {
                        color: var(--daxaColor);
                        background: rgba(15, 121, 243, 0.10);
                    }
                    &.lost {
                        color: var(--dangerColor);
                        background: rgba(231, 76, 60, 0.10);
                    }
                    &.active {
                        color: var(--successColor);
                        background: rgba(46, 212, 126, 0.10);
                    }
                    &.deactive {
                        color: var(--dangerColor);
                        background: rgba(231, 76, 60, 0.10);
                    }
                    &.successful {
                        color: var(--daxaColor);
                        background: rgba(15, 121, 243, 0.10);
                    }
                    &.upcoming {
                        color: var(--daxaColor);
                        background: rgba(15, 121, 243, 0.10);
                    }
                    &.past {
                        color: var(--dangerColor);
                        background: rgba(231, 76, 60, 0.10);
                    }
                    &.read {
                        color: var(--successColor);
                        background: rgba(46, 212, 126, 0.10);
                    }
                    &.unread {
                        color: var(--dangerColor);
                        background: rgba(231, 76, 60, 0.10);
                    }
                }
                &.expandable-rows {
                    .mat-mdc-cell {
                        border: {
                            bottom-width: 0;
                            top: 1px dashed #e0e0e0;
                        };
                    }
                    .example-detail-row {
                        .mat-mdc-cell {
                            white-space: unset;
                            padding: 0;
                            border: 0;
                        }
                    }
                    .example-element-detail {
                        align-items: center;
                        overflow: hidden;
                        display: flex;
                        padding: {
                            left: 20px;
                            right: 20px;
                        };
                    }
                    .example-element-diagram {
                        border: 2px solid var(--blackColor);
                        font-weight: lighter;
                        min-width: 80px;
                        height: 104px;
                        padding: 5px;
                        margin: {
                            bottom: 15px;
                        };
                    }
                    .example-element-symbol {
                        line-height: normal;
                        font: {
                            weight: bold;
                            size: 40px;
                        };
                    }
                    .example-element-description {
                        padding: 0 15px 15px;
                    }
                    tr {
                        cursor: pointer;

                        &.example-element-row {
                            &.example-expanded-row {
                                td {
                                    background: transparent;
                                }
                            }
                            &:not(.example-expanded-row) {
                                &:hover {
                                    td {
                                        background: whitesmoke;
                                    }
                                }
                            }
                        }
                        &:first-child {
                            .mat-mdc-cell {
                                border-top-width: 0;
                            }
                        }
                        &:nth-last-child(2) {
                            .mat-mdc-cell {
                                border: {
                                    bottom-width: 1px;
                                };
                            }
                        }
                    }
                }
            }
            .file-uploader {
                outline: 0;
                min-height: 180px;
                border-radius: 5px;
                border: 1px solid #dae0ec;
                background-color: transparent;

                .upload-input {
                    color: var(--bodyColor);
                    transition: var(--transition);

                    .upload-text {
                        b {
                            font-weight: 500;
                            color: var(--blackColor);
                        }
                    }
                    &:hover {
                        color: var(--daxaColor);
                    }
                }
                .file-info {
                    margin-bottom: 3px;
                    color: var(--blackColor);
                }
                .remove-btn {
                    color: var(--bodyColor);

                    svg {
                        top: 1px;
                        position: relative;
                    }
                }
            }
            .daxa-up-down-badge {
                background: rgba(46, 212, 126, 0.10);
                border: 1px solid var(--successColor);
                padding: 1px 5px 1px 22.84px;
                color: var(--successColor);
                display: inline-block;
                position: relative;
                border-radius: 2px;
                font-size: 14px;

                i {
                    top: 50%;
                    left: 5px;
                    font-size: 14px;
                    position: absolute;
                    transform: translateY(-50%);
                }
                &.down {
                    color: var(--dangerColor);
                    border-color: var(--dangerColor);
                    background: rgba(231, 76, 60, 0.10);
                }
            }
            &:last-child {
                padding-bottom: 0;
            }
        }
    }
}
.mat-mdc-menu-panel {
    &.card-header-menu {
        .mat-mdc-menu-content {
            .mat-mdc-menu-item {
                padding: {
                    top: 8px;
                    bottom: 8px;
                };
            }
        }
    }
    &.action-menu {
        .mat-mdc-menu-content {
            .mat-mdc-menu-item {
                padding: 8px 20px 8px 42px;
                font: {
                    weight: normal;
                    size: 15px !important;
                };
                i {
                    top: 50%;
                    left: 20px;
                    margin-top: -1.5px;
                    position: absolute;
                    color: var(--daxaColor);
                    transform: translateY(-50%);
                }
            }
        }
    }
}

// Mat Select
.mat-mdc-select-panel {
    padding: 10px 0 !important;
    border-radius: 10px !important;
    box-shadow: 0px 4px 34px rgba(101, 96, 240, 0.1) !important;

    .mat-mdc-option {
        &.mdc-list-item {
            padding: 0;
            min-height: auto;
            padding: 12px 20px;
            color: var(--blackColor);
            transition: var(--transition);
            font: {
                weight: normal;
                size: 15px !important;
            };
            &:hover {
                color: var(--daxaColor);
            }
        }
        .mdc-list-item__primary-text {
            line-height: 1;
        }
        .mat-pseudo-checkbox-full {
            margin-right: 10px;
        }
    }
}

// Breadcrumb
.breadcrumb-card {
    .breadcrumb {
        .breadcrumb-item {
            font-size: 14.5px;
            display: inline-block;
            color: var(--bodyColor);
            margin: {
                left: 12px;
                right: 12px;
            };
            a {
                color: var(--bodyColor);
                padding-left: 20px;

                i {
                    left: 0;
                    top: 50%;
                    font-size: 15px;
                    margin-top: -1px;
                    position: absolute;
                    color: var(--daxaColor);
                    transform: translateY(-50%);
                }
                &:hover {
                    color: var(--daxaColor);
                }
            }
            &:before {
                top: 50%;
                width: 5px;
                height: 5px;
                right: -14px;
                content: "";
                margin-top: 1px;
                position: absolute;
                border-radius: 50%;
                background: #a0a0a0;
                transform: translateY(-50%);
            }
            &:first-child {
                margin-left: 0;
            }
            &:last-child {
                margin-right: 0;
                color: var(--blackColor);

                &::before {
                    display: none;
                }
            }
        }
    }
}
.d-breadcrumb {
    --breadcrumb-padding-x: 0;
    --breadcrumb-padding-y: 0;
    --breadcrumb-margin-bottom: 1rem;
    --breadcrumb-bg: ;
    --breadcrumb-border-radius: ;
    --breadcrumb-divider-color: var(--secondary-color);
    --breadcrumb-item-padding-x: 0.5rem;
    --breadcrumb-item-active-color: var(--secondary-color);
    display: flex;
    flex-wrap: wrap;
    padding: var(--breadcrumb-padding-y) var(--breadcrumb-padding-x);
    margin-bottom: var(--breadcrumb-margin-bottom);
    font-size: var(--breadcrumb-font-size);
    list-style: none;
    background-color: var(--breadcrumb-bg);
    border-radius: var(--breadcrumb-border-radius);
    --secondary-color: rgba(33, 37, 41, 0.75);
    --link-color: var(--daxaColor);
}
.d-breadcrumb-item {
    &.active {
        color: var(--breadcrumb-item-active-color);
    }
    &+.d-breadcrumb-item {
        padding-left: var(--breadcrumb-item-padding-x);

        &::before {
            top: 1px;
            float: left;
            position: relative;
            padding-right: var(--breadcrumb-item-padding-x);
            color: var(--breadcrumb-divider-color);
            content: var(--breadcrumb-divider, "/");
        }
    }
    a {
        color: var(--link-color);
    }
}

// Pagination
.pagination-card {
    p {
        font-size: 15px;
    }
    .pagination {
        .pagination-item {
            margin: {
                left: 3px;
                right: 3px;
            };
            .mat-mdc-button {
                padding: 0;
                width: 35px;
                height: 35px;
                min-width: auto;
                font-size: 18px;
                border-radius: 3px;
                color: var(--bodyColor);
                border: 1px solid #e0e0e0;
                background-color: var(--whiteColor);

                i {
                    top: 2px;
                    font-size: 20px;
                    position: relative;
                }
                &.active {
                    color: var(--whiteColor);
                    border-color: var(--daxaColor);
                    background-color: var(--daxaColor);
                }
            }
            &:first-child {
                margin-left: 0;
            }
            &:last-child {
                margin-right: 0;
            }
        }
    }
}
.mat-mdc-paginator {
    background-color: transparent !important;
    
    .mat-mdc-paginator-outer-container {
        display: block;

        .mat-mdc-paginator-container {
            padding: 0;
            min-height: auto;
            justify-content: space-between;

            .mat-mdc-paginator-navigation-last, .mat-mdc-paginator-navigation-first {
                display: none;
            }
            .mat-mdc-paginator-page-size-label {
                margin: 0;
                font-size: 15px;
                color: var(--bodyColor);
            }
            .mat-mdc-paginator-page-size {
                margin-right: 0;
            }
            .mat-mdc-select-trigger {
                width: auto;
            }
            .mat-mdc-text-field-wrapper {
                border: 0;
            }
            .mdc-text-field {
                border-radius: 0;
                padding: {
                    left: 0;
                    right: 0;
                };
            }
            .mat-mdc-form-field {
                width: auto;
                margin: 0 0 0 10px;
            }
            .mat-mdc-select-value-text {
                color: var(--blackColor);
                font: {
                    size: 15px;
                    weight: 500;
                };
            }
            .mat-mdc-form-field-infix {
                min-height: auto;
                width: 100px;
                padding: {
                    top: 0;
                    bottom: 0;
                };
            }
            .mat-mdc-select-arrow {
                color: var(--bodyColor);
            }
            .mat-mdc-select-arrow-wrapper {
                margin-left: 5px;
            }
            .mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-notched-outline__leading, .mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-notched-outline__notch, .mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-notched-outline__trailing {
                border: none !important;
            }
        }
    }
    .mat-mdc-paginator-range-actions {
        .mat-mdc-paginator-range-label {
            font-size: 15px;
            margin: 0 15px 0 0;
            color: var(--bodyColor);
        }
        .mat-mdc-icon-button {
            border: 1px solid #e0e0e0;
            color: var(--bodyColor);
            padding: 4.5px 0 0 0;
            border-radius: 3px;
            margin-left: 5px;
            height: 35px;
            width: 35px;

            .mat-mdc-button-persistent-ripple {
                border-radius: 3px;
            }
            .mat-mdc-paginator-icon {
                fill: var(--bodyColor);
            }
            &[disabled] {
                .mat-mdc-paginator-icon {
                    fill: var(--mat-paginator-disabled-icon-color);
                }
            }
        }
    }
}
.pagination-list {
    --pagination-padding-x: 0.75rem;
    --pagination-padding-y: 0.375rem;
    --pagination-font-size: 1rem;
    --pagination-color: var(--link-color);
    --pagination-bg: var(--body-bg);
    --pagination-border-width: var(--border-width);
    --pagination-border-color: var(--border-color);
    --pagination-border-radius: var(--border-radius);
    --pagination-hover-color: var(--link-hover-color);
    --pagination-hover-bg: var(--tertiary-bg);
    --pagination-hover-border-color: var(--border-color);
    --pagination-focus-color: var(--link-hover-color);
    --pagination-focus-bg: var(--secondary-bg);
    --pagination-active-color: var(--whietColor);
    --pagination-active-bg: var(--daxaColor);
    --pagination-active-border-color: var(--daxaColor);
    --pagination-disabled-color: var(--secondary-color);
    --pagination-disabled-bg: var(--secondary-bg);
    --pagination-disabled-border-color: var(--border-color);
    display: flex;
    padding-left: 0;
    list-style: none;
    --link-color: var(--daxaColor);
    --body-bg: var(--whietColor);
    --border-width: 1px;
    --border-color: #dee2e6;
    --border-radius: 0.375rem;
    --link-hover-color: var(--daxaColor);
    --tertiary-bg: #f8f9fa;

    .page-link {
        position: relative;
        display: block;
        padding: var(--pagination-padding-y) var(--pagination-padding-x);
        font-size: var(--pagination-font-size);
        color: var(--pagination-color);
        text-decoration: none;
        background-color: var(--pagination-bg);
        border: var(--pagination-border-width) solid var(--pagination-border-color);
        transition: var(--transition);
    
        &:hover, &.active {
            z-index: 2;
            color: var(--pagination-hover-color);
            background-color: var(--pagination-hover-bg);
            border-color: var(--pagination-hover-border-color);
        }
        &:focus {
            z-index: 3;
            color: var(--pagination-focus-color);
            background-color: var(--pagination-focus-bg);
            outline: 0;
        }
    }
    .page-item {
        &:first-child {
            .page-link {
                border-top-left-radius: var(--pagination-border-radius);
                border-bottom-left-radius: var(--pagination-border-radius);
            }
        }
        &:not(:first-child) {
            .page-link {
                margin-left: calc(var(--border-width) * -1);
            }
        }
        &:last-child {
            .page-link {
                border-top-right-radius: var(--pagination-border-radius);
                border-bottom-right-radius: var(--pagination-border-radius);
            }
        }
    }
}
.cdk-visually-hidden {
    margin: 0;
}

// Card Borderd Theme
.card-borderd-theme {
    .mat-mdc-card {
        box-shadow: var(--borderBoxShadow) !important;
    }
}

// Card Border Radius
.card-border-radius {
    .border-radius, .border-top-radius, .border-bottom-radius {
        border-radius: 0 !important;
    }
    .header-area {
        .header-left-side {
            .search-box {
                .input-search {
                    border-radius: 0 !important;
                }
            }
        }
    }
    .mat-mdc-card {
        border-radius: 0 !important;

        &.daxa-card {
            .mat-mdc-card-header {
                .mat-mdc-card-header-text {
                    .mat-mdc-card-subtitle, .mat-mdc-card-title {
                        .search-box {
                            .input-search {
                                border-radius: 0 !important;
                            }
                        }
                    }
                }
            }
            .mat-mdc-card-content {
                .apexcharts-tooltip {
                    border-radius: 0 !important;
                    
                    * {
                        border-radius: 0 !important;
                    }
                }
                .NgxEditor__Wrapper {
                    border-radius: 0 !important;

                    * {
                        border-radius: 0 !important;
                    }
                }
            }
            &.chat-projects-user-card {
                .mat-mdc-card-content {
                    .chat-body {
                        ul {
                            li {
                                .message {
                                    p {
                                        border-radius: 0 !important;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            &.active-project-card {
                .mat-mdc-card-content {
                    .project-status {
                        border-radius: 0 !important;
                    }
                }
            }
            .daxa-badge {
                border-radius: 0 !important;
            }
            &.todays-course-card {
                .mat-mdc-card-content {
                    .course-item {
                        .image {
                            img {
                                border-radius: 0 !important;
                            }
                        }
                    }
                }
            }
            &.chat-sidebar-card, &.sidebar-card, &.filter-sidebar-card {
                .mat-mdc-card-content {
                    .search-box {
                        .input-search {
                            border-radius: 0 !important;
                        }
                    }
                }
            }
            &.chat-card {
                .mat-mdc-card-content {
                    .chat-body {
                        ul {
                            li {
                                .message {
                                    p {
                                        border-radius: 0 !important;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            &.product-details-card {
                .mat-mdc-card-content {
                    .product-details-image {
                        border-radius: 0 !important;

                        * {
                            border-radius: 0 !important;
                        }
                    }
                    .add-to-cart {
                        .quantity-counter {
                            input {
                                border-radius: 0 !important;
                            }
                        }
                    }
                }
            }
            .quantity-counter {
                input {
                    border-radius: 0 !important;
                }
            }
            &.project-discussion-card, &.ticket-details-card {
                .mat-mdc-card-content {
                    .chat-body {
                        ul {
                            li {
                                &.right {
                                    .message {
                                        p {
                                            border-radius: 0 !important;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            input {
                border-radius: 0 !important;
            }
            &.search-card {
                .mat-mdc-card-content {
                    .search-item {
                        border-radius: 0 !important;
                    }
                }
            }
        }
    }
    .mat-mdc-paginator {
        .mat-mdc-paginator-range-actions {
            .mat-mdc-icon-button {
                border-radius: 0 !important;
            }
        }
    }
    .mat-mdc-checkbox, .mat-mdc-button, .fc, .mat-calendar, .file-uploader, .mat-mdc-tab-labels, .alert, .badge, .mat-button-toggle-group, .mat-mdc-outlined-button, .mat-mdc-unelevated-button, .mdc-evolution-chip-set, .example-boundary, .example-container, .example-list, .mat-expansion-panel, .pagination-list, .pagination, .mat-mdc-progress-bar {
        border-radius: 0 !important;
        
        * {
            border-radius: 0 !important;
        }
    }
    .mat-mdc-raised-button {
        border-radius: 0 !important;
    }
    .mat-mdc-form-field {
        border-radius: 0 !important;

        * {
            border-radius: 0 !important;
        }
    }
}

/* Max width 767px */
@media only screen and (max-width : 767px) {

    // Mat Body
    .mat-body, .mat-body-2, .mat-typography .mat-body, .mat-typography .mat-body-2, .mat-typography {
        font-size: 14px;
    }

    // Mat Paragraph
    .mat-body p, .mat-body-2 p, .mat-typography .mat-body p, .mat-typography .mat-body-2 p, .mat-typography p {
        font-size: 14px;
    }

    // Mat Heading
    .mat-h1, .mat-headline-5, .mat-typography .mat-h1, .mat-typography .mat-headline-5, .mat-typography h1 {
        font-size: 36px;
    }
    .mat-h2, .mat-headline-6, .mat-typography .mat-h2, .mat-typography .mat-headline-6, .mat-typography h2 {
        font-size: 28px;
    }
    .mat-h3, .mat-subtitle-1, .mat-typography .mat-h3, .mat-typography .mat-subtitle-1, .mat-typography h3 {
        font-size: 24px;
    }
    .mat-h4, .mat-body-1, .mat-typography .mat-h4, .mat-typography .mat-body-1, .mat-typography h4 {
        font-size: 20px;
    }
    .mat-h5, .mat-typography .mat-h5, .mat-typography h5 {
        font-size: 16px;
    }

    // Mat Card
    .mat-mdc-card {
        &.daxa-card {
            padding: 15px;
    
            .mat-mdc-card-header {
                margin-bottom: 15px;
    
                .mat-mdc-card-header-text {
                    .mat-mdc-card-title {
                        .search-box {
                            width: 100%;
                        }
                        .mat-mdc-button {
                            &.add-new-btn {
                                font-size: 14px !important;
                            }
                        }
                    }
                    .mat-mdc-card-subtitle {
                        .mat-mdc-button {
                            &.card-header-menu-btn {
                                padding: 0 15px 0 0;
                                font-size: 14px !important;
                            }
                            &.card-header-link-btn {
                                font-size: 14px !important;
                            }
                        }
                        .search-box {
                            width: 100%;
                        }
                        .buttons-list {
                            margin-bottom: -8px;
                            
                            .mat-mdc-button {
                                margin: {
                                    right: 8px;
                                    bottom: 8px;
                                };
                                &:not(:first-child) {
                                    margin-left: 0;
                                }
                            }
                        }
                        .mat-mdc-button {
                            &.add-new-btn {
                                font-size: 14px !important;
                            }
                        }
                        .info-buttons-list {
                            .mat-mdc-button {
                                margin-left: 15px;
    
                                i {
                                    font-size: 16px;
                                }
                            }
                        }
                    }
                }
            }
            .mat-mdc-card-content {
                .apexcharts-tooltip {
                    .apexcharts-tooltip-title {
                        padding: 8px 25px 8px 10px;
                    }
                    .apexcharts-tooltip-series-group {
                        padding: 8px 25px 8px 10px;
                    }
                }
                .apexcharts-tooltip-rangebar {
                    .series-name {
                        padding: 8px 25px 8px 10px;
                        font-size: 14px !important;
                    }
                    div {
                        &:nth-child(2) {
                            padding: 8px 25px 8px 10px;
                        }
                    }
                }
                .NgxEditor__Wrapper {
                    .NgxEditor {
                        min-height: 150px;
                    }
                }
                .mat-mdc-table {
                    .mat-mdc-header-row {
                        font-size: 14px;
                    }
                    .mat-mdc-header-cell {
                        padding: 15px;
                    }
                    .mdc-data-table__content, .mat-mdc-row {
                        font-size: 14px;
                    }
                    .mat-mdc-cell {
                        padding: 15px;
                    }
                    .mat-mdc-footer-row {
                        font-size: 14px;

                        .mdc-data-table__cell {
                            padding: 15px;
                        }
                    }
                    .mat-mdc-no-data-row {
                        td {
                            padding: 15px;
                        }
                    }
                    &.expandable-rows {
                        .example-element-detail {
                            display: block;
                            padding: {
                                left: 15px;
                                right: 15px;
                            };
                        }
                        .example-element-diagram {
                            max-width: 80px;
                            margin: {
                                top: 0;
                                bottom: 15px;
                            };
                        }
                        .example-element-description {
                            padding: 0 0 15px;
                        }
                    }
                    .daxa-badge {
                        font-size: 14px;
                    }
                }
            }
        }
    }
    .mat-mdc-menu-panel {
        &.card-header-menu {
            .mat-mdc-menu-content {
                .mat-mdc-menu-item {
                    font-size: 14px;
                }
            }
        }
        &.action-menu {
            .mat-mdc-menu-content {
                .mat-mdc-menu-item {
                    font-size: 14px;
                }
            }
        }
    }

    // Mat Select
    .mat-mdc-select-panel {
        .mat-mdc-option {
            &.mdc-list-item {
                padding: 7px 20px;
                font-size: 14px;
            }
        }
    }

    // Breadcrumb
    .breadcrumb-card {
        .breadcrumb {
            .breadcrumb-item {
                margin-top: 9px;
            }
        }
    }

    // Pagination
    .pagination-card {
        p {
            font-size: 14px;
        }
        .pagination {
            margin-top: 12px !important;

            .pagination-item {
                .mat-mdc-button {
                    width: 32px;
                    height: 32px;
                    font-size: 15px;
    
                    i {
                        font-size: 18px;
                    }
                }
            }
        }
    }
    .mat-mdc-paginator {
        .mat-mdc-paginator-outer-container {
            .mat-mdc-paginator-container {
                display: block;

                .mat-mdc-paginator-page-size-label {
                    font-size: 14px;
                }
                .mat-mdc-form-field {
                    margin: 0 0 0 5px;
                }
                .mat-mdc-select-value-text {
                    font-size: 14px;
                }
            }
        }
        .mat-mdc-paginator-range-actions {
            margin-top: 10px;
            
            .mat-mdc-paginator-range-label {
                margin: 0 10px 0 0;
                font-size: 14px;
            }
            .mat-mdc-icon-button {
                padding: 2.5px 0 0 0;
                height: 32px;
                width: 32px;
            }
        }
    }

}

/* Min width 576px to Max width 767px */
@media only screen and (min-width : 576px) and (max-width : 767px) {

    // Mat Card
    .mat-mdc-card {
        &.daxa-card {
            padding: 20px;
            
            .mat-mdc-card-content {
                .mat-mdc-table {
                    .mat-mdc-table {
                        .mat-mdc-header-cell {
                            padding: {
                                left: 20px;
                                right: 20px;
                            };
                        }
                        .mat-mdc-cell {
                            padding: {
                                left: 20px;
                                right: 20px;
                            };
                        }
                        .mat-mdc-footer-row {
                            .mdc-data-table__cell {
                                padding: {
                                    left: 20px;
                                    right: 20px;
                                };
                            }
                        }
                        .mat-mdc-no-data-row {
                            td {
                                padding: {
                                    left: 20px;
                                    right: 20px;
                                };
                            }
                        }
                        &.expandable-rows {
                            .example-element-detail {
                                padding: {
                                    left: 20px;
                                    right: 20px;
                                };
                            }
                        }
                    }
                }
            }
        }
    }

}

/* Min width 768px to Max width 991px */
@media only screen and (min-width : 768px) and (max-width : 991px) {

    // Mat Body
    .mat-body, .mat-body-2, .mat-typography .mat-body, .mat-typography .mat-body-2, .mat-typography {
        font-size: 15px;
    }

    // Mat Paragraph
    .mat-body p, .mat-body-2 p, .mat-typography .mat-body p, .mat-typography .mat-body-2 p, .mat-typography p {
        font-size: 15px;
    }

    // Mat Card
    .mat-mdc-card {
        &.daxa-card {
            .mat-mdc-card-header {
                .mat-mdc-card-header-text {
                    .mat-mdc-card-title {
                        .mat-mdc-button {
                            &.add-new-btn {
                                font-size: 15px !important;
                            }
                        }
                    }
                    .mat-mdc-card-subtitle {
                        .mat-mdc-button {
                            &.add-new-btn {
                                font-size: 15px !important;
                            }
                        }
                    }
                }
            }
            .mat-mdc-card-content {
                .mat-mdc-table {
                    .mat-mdc-header-row {
                        font-size: 15px;
                    }
                    .mdc-data-table__content, .mat-mdc-row {
                        font-size: 15px;
                    }
                    .mat-mdc-footer-row {
                        font-size: 15px;
                    }
                }
            }
        }
    }

    // Pagination
    .pagination-card {
        .pagination {
            margin-top: 12px !important;
        }
    }

}

/* Min width 992px to Max width 1199px */
@media only screen and (min-width : 992px) and (max-width : 1199px) {}

/* Min width 1200px to Max width 1399px */
@media only screen and (min-width: 1200px) and (max-width: 1399px) {}

/* Min width 1600px */
@media only screen and (min-width: 1600px) {}
```

```scss
// _ui-kit.scss

// Global
html {
    --mat-expansion-header-text-tracking: normal;
    --mat-expansion-container-text-tracking: normal;
    --mat-option-label-text-tracking: normal;
    --mat-optgroup-label-text-tracking: normal;
    --mat-card-title-text-tracking: normal;
    --mat-card-subtitle-text-tracking: normal;
    --mdc-plain-tooltip-supporting-text-tracking: normal;
    --mdc-filled-text-field-label-text-tracking: normal;
    --mdc-outlined-text-field-label-text-tracking: normal;
    --mat-form-field-container-text-tracking: normal;
    --mat-form-field-subscript-text-tracking: normal;
    --mat-select-trigger-text-tracking: normal;
    --mdc-dialog-subhead-tracking: normal;
    --mdc-dialog-supporting-text-tracking: normal;
    --mdc-chip-label-text-tracking: normal;
    --mat-switch-label-text-tracking: normal;
    --mat-radio-label-text-tracking: normal;
    --mdc-slider-label-label-text-tracking: normal;
    --mat-menu-item-label-text-tracking: normal;
    --mdc-list-list-item-label-text-tracking: normal;
    --mdc-list-list-item-supporting-text-tracking: normal;
    --mdc-list-list-item-trailing-supporting-text-tracking: normal;
    --mat-paginator-container-text-tracking: normal;
    --mat-tab-header-label-text-tracking: normal;
    --mat-checkbox-label-text-tracking: normal;
    --mdc-text-button-label-text-tracking: normal;
    --mdc-protected-button-label-text-tracking: normal;
    --mdc-filled-button-label-text-tracking: normal;
    --mdc-outlined-button-label-text-tracking: normal;
    --mdc-extended-fab-label-text-tracking: normal;
    --mat-table-header-headline-tracking: normal;
    --mat-table-row-item-label-text-tracking: normal;
    --mat-table-footer-supporting-text-tracking: normal;
    --mat-bottom-sheet-container-text-tracking: normal;
    --mat-standard-button-toggle-label-text-tracking: normal;
    --mat-toolbar-title-text-tracking: normal;
    --mat-expansion-header-text-font: var(--fontFamily);
    --mat-expansion-container-text-font: var(--fontFamily);
    --mat-option-label-text-font: var(--fontFamily);
    --mat-optgroup-label-text-font: var(--fontFamily);
    --mat-card-title-text-font: var(--fontFamily);
    --mat-card-subtitle-text-font: var(--fontFamily);
    --mdc-plain-tooltip-supporting-text-font: var(--fontFamily);
    --mdc-filled-text-field-label-text-font: var(--fontFamily);
    --mdc-outlined-text-field-label-text-font: var(--fontFamily);
    --mat-form-field-container-text-font: var(--fontFamily);
    --mat-form-field-subscript-text-font: var(--fontFamily);
    --mat-select-trigger-text-font: var(--fontFamily);
    --mdc-dialog-subhead-font: var(--fontFamily);
    --mdc-dialog-supporting-text-font: var(--fontFamily);
    --mdc-chip-label-text-font: var(--fontFamily);
    --mat-switch-label-text-font: var(--fontFamily);
    --mat-radio-label-text-font: var(--fontFamily);
    --mdc-slider-label-label-text-font: var(--fontFamily);
    --mat-menu-item-label-text-font: var(--fontFamily);
    --mdc-list-list-item-label-text-font: var(--fontFamily);
    --mdc-list-list-item-supporting-text-font: var(--fontFamily);
    --mdc-list-list-item-trailing-supporting-text-font: var(--fontFamily);
    --mat-paginator-container-text-font: var(--fontFamily);
    --mat-tab-header-label-text-font: var(--fontFamily);
    --mat-checkbox-label-text-font: var(--fontFamily);
    --mdc-text-button-label-text-font: var(--fontFamily);
    --mdc-protected-button-label-text-font: var(--fontFamily);
    --mdc-filled-button-label-text-font: var(--fontFamily);
    --mdc-outlined-button-label-text-font: var(--fontFamily);
    --mdc-extended-fab-label-text-font: var(--fontFamily);
    --mdc-snackbar-supporting-text-font: var(--fontFamily);
    --mat-table-header-headline-font: var(--fontFamily);
    --mat-table-row-item-label-text-font: var(--fontFamily);
    --mat-table-footer-supporting-text-font: var(--fontFamily);
    --mat-badge-text-font: var(--fontFamily);
    --mat-bottom-sheet-container-text-font: var(--fontFamily);
    --mat-standard-button-toggle-label-text-font: var(--fontFamily);
    --mat-datepicker-calendar-text-font: var(--fontFamily);
    --mat-stepper-container-text-font: var(--fontFamily);
    --mat-stepper-header-label-text-font: var(--fontFamily);
    --mat-toolbar-title-text-font: var(--fontFamily);
    --mat-tree-node-text-font: var(--fontFamily);
    --mat-autocomplete-background-color: var(--whiteColor);
    --mat-autocomplete-container-elevation-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;
    --mat-option-selected-state-layer-color: rgba(26, 27, 31, 0.08);
    --mdc-text-button-label-text-weight: normal;
    --mdc-text-button-label-text-size: var(--fontSize);
    --mdc-text-button-container-shape: 4px;
    --mdc-text-button-label-text-color: var(--blackColor);
    --mdc-protected-button-container-shape: 4px;
    --mdc-protected-button-label-text-color: var(--blackColor);
    --mdc-outlined-button-container-shape: 4px;
    --mdc-outlined-button-outline-color: #e0e0e0;
    --mdc-outlined-button-label-text-color: var(--blackColor);
    --mdc-filled-button-container-shape: 4px;
    --mdc-filled-button-container-color: var(--blackColor);
    --mdc-icon-button-icon-color: var(--blackColor);
    --mdc-fab-container-shape: 50%;
    --mat-fab-foreground-color: var(--whiteColor);
    --mat-fab-state-layer-color: var(--whiteColor);
    --mdc-fab-small-container-shape: 4px;
    --mat-fab-small-foreground-color: var(--whiteColor);
    --mat-fab-small-state-layer-color: var(--whiteColor);
    --mdc-extended-fab-container-shape: 4px;
    --mat-standard-button-toggle-text-color: var(--blackColor);
    --mat-standard-button-toggle-state-layer-color: var(--blackColor);
    --mat-standard-button-toggle-divider-color: #e0e0e0;
    --mat-bottom-sheet-container-shape: 14px;
    --mat-bottom-sheet-container-text-color: var(--blackColor);
    --mat-bottom-sheet-container-background-color: var(--whiteColor);
    --mdc-list-list-item-label-text-color: var(--blackColor);
    --mdc-list-list-item-supporting-text-color: var(--bodyColor);
    --mdc-list-list-item-leading-icon-color: var(--bodyColor);
    --mdc-list-list-item-trailing-supporting-text-color: var(--bodyColor);
    --mdc-list-list-item-trailing-icon-color: var(--bodyColor);
    --mat-list-active-indicator-shape: 4px;
    --mdc-checkbox-unselected-icon-color: #838d9d;
    --mdc-chip-focus-outline-color: #838d9d;
    --mdc-chip-container-shape-radius: 4px;
    --mdc-chip-outline-color: #e0e0e0;
    --mdc-chip-elevated-selected-container-color: var(--daxaColor);
    --mdc-chip-selected-label-text-color: var(--whiteColor);
    --mdc-chip-label-text-color: var(--blackColor);
    --mdc-chip-with-icon-icon-color: var(--blackColor);
    --mdc-chip-with-icon-selected-icon-color: var(--whiteColor);
    --mat-datepicker-calendar-container-background-color: var(--whiteColor);
    --mat-datepicker-calendar-container-text-color: var(--blackColor);
    --mat-datepicker-calendar-container-shape: 10px;
    --mat-datepicker-calendar-container-elevation-shadow: 0px 4px 45px 0px rgba(0, 0, 0, .1);
    --mat-datepicker-calendar-date-today-outline-color: var(--daxaColor);
    --mat-datepicker-calendar-date-preview-state-outline-color: var(--daxaColor);
    --mdc-dialog-subhead-color: var(--blackColor);
    --mdc-dialog-container-shape: 10px;
    --mdc-dialog-container-color: var(--whiteColor);
    --mat-menu-item-label-text-size: var(--fontSize);
    --mat-divider-color: rgba(0, 0, 0, .08);
    --mat-expansion-container-background-color: var(--whiteColor);
    --mat-expansion-header-text-color: var(--blackColor);
    --mat-expansion-actions-divider-color: #e0e0e0;
    --mdc-filled-text-field-caret-color: var(--daxaColor);
    --mdc-filled-text-field-focus-active-indicator-color: var(--daxaColor);
    --mdc-filled-text-field-focus-label-text-color: var(--daxaColor);
    --mdc-filled-text-field-input-text-color: var(--blackColor);
    --mdc-filled-text-field-label-text-color: var(--bodyColor);
    --mdc-linear-progress-active-indicator-color: var(--daxaColor);
    --mdc-linear-progress-track-color: #f4f6fc;
    --mdc-circular-progress-active-indicator-color: var(--daxaColor);
    --mat-select-panel-background-color: var(--whiteColor);
    --mat-option-focus-state-layer-color: rgba(0, 0, 0, .07);
    --mat-full-pseudo-checkbox-unselected-icon-color: #838d9d;
    --mat-sidenav-container-divider-color: #e0e0e0;
    --mat-sidenav-container-shape: 0;
    --mat-sidenav-container-background-color: var(--whiteColor);
    --mdc-slider-inactive-track-height: 5px;
    --mdc-slider-active-track-height: 5px;
    --mdc-slider-handle-color: var(--daxaColor);
    --mdc-slider-focus-handle-color: var(--daxaColor);
    --mdc-slider-hover-handle-color: var(--daxaColor);
    --mdc-slider-active-track-color: var(--daxaColor);
    --mdc-slider-handle-height: 15px;
    --mdc-slider-handle-width: 15px;
    --mat-stepper-header-label-text-size: var(--fontSize);
    --mat-stepper-header-selected-state-label-text-size: var(--fontSize);
    --mat-tab-header-label-text-size: var(--fontSize);
    --mat-toolbar-container-background-color: #eff3f9;
    --mat-full-pseudo-checkbox-selected-icon-color: var(--daxaColor);
    --mat-minimal-pseudo-checkbox-selected-checkmark-color: var(--daxaColor);
    --mdc-outlined-text-field-caret-color: var(--daxaColor);
    --mdc-outlined-text-field-focus-outline-color: var(--daxaColor);
    --mdc-outlined-text-field-focus-label-text-color: var(--daxaColor);
    --mat-form-field-focus-select-arrow-color: var(--daxaColor);
    --mat-select-focused-arrow-color: var(--daxaColor);
    --mdc-switch-selected-focus-state-layer-color: var(--daxaColor);
    --mdc-switch-selected-hover-state-layer-color: var(--daxaColor);
    --mdc-switch-selected-pressed-state-layer-color: var(--daxaColor);
    --mdc-switch-selected-focus-track-color: var(--daxaColor);
    --mdc-switch-selected-hover-track-color: var(--daxaColor);
    --mdc-switch-selected-pressed-track-color: var(--daxaColor);
    --mdc-switch-selected-track-color: var(--daxaColor);
    --mdc-radio-selected-focus-icon-color: var(--daxaColor);
    --mdc-radio-selected-hover-icon-color: var(--daxaColor);
    --mdc-radio-selected-icon-color: var(--daxaColor);
    --mdc-radio-selected-pressed-icon-color: var(--daxaColor);
    --mat-radio-checked-ripple-color: var(--daxaColor);
    --mdc-slider-label-container-color: var(--daxaColor);
    --mat-slider-ripple-color: var(--daxaColor);
    --mdc-list-list-item-selected-trailing-icon-color: var(--daxaColor);
    --mdc-tab-indicator-active-indicator-color: var(--daxaColor);
    --mat-tab-header-active-focus-indicator-color: var(--daxaColor);
    --mat-tab-header-active-hover-indicator-color: var(--daxaColor);
    --mdc-checkbox-selected-focus-icon-color: var(--daxaColor);
    --mdc-checkbox-selected-hover-icon-color: var(--daxaColor);
    --mdc-checkbox-selected-icon-color: var(--daxaColor);
    --mdc-checkbox-selected-focus-state-layer-color: var(--daxaColor);
    --mdc-checkbox-selected-hover-state-layer-color: var(--daxaColor);
    --mdc-checkbox-unselected-pressed-state-layer-color: var(--daxaColor);
    --mat-text-button-state-layer-color: var(--daxaColor);
    --mat-protected-button-state-layer-color: var(--daxaColor);
    --mat-outlined-button-state-layer-color: var(--daxaColor);
    --mat-datepicker-calendar-date-selected-state-background-color: var(--daxaColor);
    --mat-datepicker-calendar-date-today-selected-state-outline-color: var(--daxaColor);
    --mat-checkbox-label-text-size: var(--fontSize);
    --mat-radio-label-text-size: var(--fontSize);
    --mat-stepper-header-icon-background-color: rgba(0, 0, 0, .54);
    --mat-stepper-line-color: #e0e0e0;
}

// Mat Input
.mat-mdc-form-field {
    width: 100%;
    border-radius: 5px;

    .mat-mdc-text-field-wrapper {
        background-color: transparent;
        border: 1px solid #dae0ec;
        border-radius: 5px;
    }
    .mdc-text-field--filled {
        &:not(.mdc-text-field--disabled) {
            background-color: transparent;
        }
        .mdc-floating-label--float-above {
            top: 30px;
        }
        &:not(.mdc-text-field--disabled) {
            .mdc-line-ripple {
                &::before {
                    border-bottom-color: transparent !important;
                }
            }
        }
        &:not(.mdc-text-field--disabled) {
            &:not(.mdc-text-field--focused):hover {
                .mdc-line-ripple {
                    &::before {
                        border-bottom-color: transparent !important;
                    }
                }
            }
        }
    }
    .mat-mdc-form-field-focus-overlay {
        border-radius: 5px;
    }
    .mdc-text-field {
        padding: {
            left: 15px;
            right: 15px;
        };
    }
    .mat-mdc-form-field-hint-wrapper, .mat-mdc-form-field-error-wrapper {
        top: 5px;
        padding: 0;
        font-size: 14px;
        position: relative;

        &::before {
            display: none;
        }
    }
    .mat-mdc-form-field-bottom-align {
        &::before {
            display: none;
        }
    }
    .mat-mdc-form-field-text-prefix {
        position: relative;
        top: -8px;
    }
    &.textarea {
        textarea {
            min-height: 120px;
        }
    }
}
.mat-mdc-form-field-icon-suffix, [dir=rtl] .mat-mdc-form-field-icon-prefix {
    padding: {
        left: 0 !important;
        right: 4px !important;
    };
}

// Mat Calendar
.mat-datepicker-content {
    .mat-datepicker-content-container {
        .mat-calendar {
            padding: 15px;
            height: auto;
            width: 290px;

            .mat-calendar-header {
                padding: 0;

                .mat-calendar-controls {
                    margin-top: 0;
                }
                .mat-calendar-period-button {
                    background-color: #f5f5f5;
                    color: var(--blackColor);
                    padding: 10px 25px;
                    min-width: auto;
                    height: auto;
                    margin: 0;
                }
                .mat-calendar-previous-button, .mat-calendar-next-button {
                    padding: 0;
                    width: 37px;
                    height: 37px;
                    min-width: auto;
                    background-color: #f5f5f5;
                    
                    &::after {
                        margin: 14px;
                    }
                    .mat-mdc-button-touch-target {
                        width: 100%;
                    }
                }
                .mat-calendar-next-button {
                    margin-left: 5px;
                }
            }
            .mat-calendar-content {
                padding: 0;
            }
            .mat-calendar-body-cell-content {
                color: var(--blackColor);
            }
            .mat-calendar-body-today {
                &:not(.mat-calendar-body-selected) {
                    &:not(.mat-calendar-body-comparison-identical) {
                        color: var(--whiteColor) !important;
                        border-color: var(--daxaColor) !important;
                        background-color: var(--daxaColor) !important;
                    }
                }
            }
            .mat-calendar-body-selected {
                color: var(--whiteColor);
                background-color: var(--daxaColor);
            }
            .mat-calendar-arrow {
                margin: -3px 0 0 5px;
            }
        }
    }
    &.mat-datepicker-content-touch {
        .mat-datepicker-content-container {
            .mat-calendar {
                width: 100%;
            }
        }
    }
}

// Mat Button
.mdc-button {
    &.mat-mdc-button {
        height: auto;
        padding: 12px 35px;
    }
    &.mat-mdc-raised-button {
        padding: 12px 35px;
        height: auto;
    }
    &.mat-mdc-outlined-button {
        height: auto;
        padding: 11px 35px;
    }
    &.mat-mdc-unelevated-button {
        height: auto;
    }
    &.mdc-button--unelevated {
        padding: 12px 35px;
    }
    .mat-mdc-button-touch-target {
        height: 100% !important;
    }
    &.daxa {
        --mdc-text-button-label-text-color: var(--daxaColor);
        --mdc-protected-button-label-text-color: var(--daxaColor);
        --mdc-outlined-button-label-text-color: var(--daxaColor);
        --mdc-filled-button-container-color: var(--daxaColor);
    }
    &.mat-primary {
        --mdc-text-button-label-text-color: var(--primaryColor);
        --mdc-protected-button-label-text-color: var(--primaryColor);
        --mdc-outlined-button-label-text-color: var(--primaryColor);
        --mdc-filled-button-container-color: var(--primaryColor);
    }
}
.mdc-icon-button {
    &.daxa {
        --mdc-icon-button-icon-color: var(--daxaColor);
    }
    &.mat-primary {
        --mdc-icon-button-icon-color: var(--primaryColor);
    }
    &.mat-accent {
        --mdc-icon-button-icon-color: #343dff;
    }
    &.mat-warn {
        --mdc-icon-button-icon-color: var(--dangerColor);
    }
}
.mdc-fab {
    &.mat-primary {
        --mdc-fab-container-color: var(--primaryColor);
        --mdc-fab-small-container-color: var(--primaryColor);
    }
}
.mat-warn {
    &.mat-mdc-button-base {
        --mdc-text-button-label-text-color: var(--dangerColor);
        --mdc-protected-button-label-text-color: var(--dangerColor);
        --mdc-filled-button-container-color: var(--dangerColor);
        --mdc-outlined-button-label-text-color: var(--dangerColor);
        --mat-text-button-state-layer-color: var(--dangerColor);
        --mat-protected-button-state-layer-color: var(--dangerColor);
        --mat-outlined-button-state-layer-color: var(--dangerColor);
    }
    &.mat-mdc-fab, &.mat-mdc-mini-fab {
        --mdc-fab-container-color: var(--dangerColor);
        --mdc-fab-small-container-color: var(--dangerColor);
    }
}
.mat-accent {
    &.mat-mdc-fab, &.mat-mdc-mini-fab {
        --mdc-fab-container-color: #343dff;
        --mdc-fab-small-container-color: #343dff;
        --mat-fab-foreground-color: var(--whiteColor);
        --mat-fab-state-layer-color: var(--whiteColor);
        --mat-fab-small-foreground-color: var(--whiteColor);
        --mat-fab-small-state-layer-color: var(--whiteColor);

        &.daxa {
            --mdc-fab-container-color: var(--daxaColor);
            --mdc-fab-small-container-color: var(--daxaColor);
        }
    }
}
.mat-mdc-mini-fab {
    .mat-mdc-button-touch-target {
        width: 100% !important;
        height: 100% !important;
    }
}
.mat-mdc-fab {
    .mat-mdc-button-touch-target {
        height: 100% !important;
    }
}

// Carousel
.owl-theme {
    .owl-dots {
        margin-top: 10px;
        
        .owl-dot {
            span {
                transition: var(--transition);
                margin: 0 4px;
            }
            &:hover, &.active {
                span {
                    background: var(--daxaColor);
                }
            }
        }
    }
    .owl-nav {
        margin-top: 15px;

        [class*=owl-] {
            color: var(--blackColor);
            background-color: #f5f5f5;
            transition: var(--transition);
            margin: {
                top: 0;
                bottom: 0;
            };
            &:hover {
                color: var(--whiteColor);
                background: var(--daxaColor);
            }
        }
        &.disabled + .owl-dots {
            margin-top: 15px;
        }
    }
}

// Mat Checkbox
.mat-accent {
    &.mat-mdc-checkbox {
        --mdc-checkbox-selected-focus-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-hover-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-focus-state-layer-color: var(--daxaColor);
        --mdc-checkbox-selected-hover-state-layer-color: var(--daxaColor);
        --mdc-checkbox-unselected-pressed-state-layer-color: var(--daxaColor);
        --mat-checkbox-label-text-color: var(--blackColor);

        &.primary {
            --mdc-checkbox-selected-focus-icon-color: var(--primaryColor);
            --mdc-checkbox-selected-hover-icon-color: var(--primaryColor);
            --mdc-checkbox-selected-icon-color: var(--primaryColor);
            --mdc-checkbox-selected-focus-state-layer-color: var(--primaryColor);
            --mdc-checkbox-selected-hover-state-layer-color: var(--primaryColor);
            --mdc-checkbox-unselected-pressed-state-layer-color: var(--primaryColor);
        }
        &.secondary {
            --mdc-checkbox-selected-focus-icon-color: #6c757d;
            --mdc-checkbox-selected-hover-icon-color: #6c757d;
            --mdc-checkbox-selected-icon-color: #6c757d;
            --mdc-checkbox-selected-focus-state-layer-color: #6c757d;
            --mdc-checkbox-selected-hover-state-layer-color: #6c757d;
            --mdc-checkbox-unselected-pressed-state-layer-color: #6c757d;
        }
        &.success {
            --mdc-checkbox-selected-focus-icon-color: var(--successColor);
            --mdc-checkbox-selected-hover-icon-color: var(--successColor);
            --mdc-checkbox-selected-icon-color: var(--successColor);
            --mdc-checkbox-selected-focus-state-layer-color: var(--successColor);
            --mdc-checkbox-selected-hover-state-layer-color: var(--successColor);
            --mdc-checkbox-unselected-pressed-state-layer-color: var(--successColor);
        }
        &.info {
            --mdc-checkbox-selected-focus-icon-color: var(--infoColor);
            --mdc-checkbox-selected-hover-icon-color: var(--infoColor);
            --mdc-checkbox-selected-icon-color: var(--infoColor);
            --mdc-checkbox-selected-focus-state-layer-color: var(--infoColor);
            --mdc-checkbox-selected-hover-state-layer-color: var(--infoColor);
            --mdc-checkbox-unselected-pressed-state-layer-color: var(--infoColor);
        }
        &.warning {
            --mdc-checkbox-selected-focus-icon-color: var(--warningColor);
            --mdc-checkbox-selected-hover-icon-color: var(--warningColor);
            --mdc-checkbox-selected-icon-color: var(--warningColor);
            --mdc-checkbox-selected-focus-state-layer-color: var(--warningColor);
            --mdc-checkbox-selected-hover-state-layer-color: var(--warningColor);
            --mdc-checkbox-unselected-pressed-state-layer-color: var(--warningColor);
        }
        &.danger {
            --mdc-checkbox-selected-focus-icon-color: var(--dangerColor);
            --mdc-checkbox-selected-hover-icon-color: var(--dangerColor);
            --mdc-checkbox-selected-icon-color: var(--dangerColor);
            --mdc-checkbox-selected-focus-state-layer-color: var(--dangerColor);
            --mdc-checkbox-selected-hover-state-layer-color: var(--dangerColor);
            --mdc-checkbox-unselected-pressed-state-layer-color: var(--dangerColor);
        }
        &.light {
            --mdc-checkbox-selected-focus-icon-color: #6c757d;
            --mdc-checkbox-selected-hover-icon-color: #6c757d;
            --mdc-checkbox-selected-icon-color: #6c757d;
            --mdc-checkbox-selected-focus-state-layer-color: #6c757d;
            --mdc-checkbox-selected-hover-state-layer-color: #6c757d;
            --mdc-checkbox-unselected-pressed-state-layer-color: #6c757d;
        }
        &.dark {
            --mdc-checkbox-selected-focus-icon-color: #000000;
            --mdc-checkbox-selected-hover-icon-color: #000000;
            --mdc-checkbox-selected-icon-color: #000000;
            --mdc-checkbox-selected-focus-state-layer-color: #000000;
            --mdc-checkbox-selected-hover-state-layer-color: #000000;
            --mdc-checkbox-unselected-pressed-state-layer-color: #000000;
        }
    }
}
.mat-mdc-checkbox {
    .mdc-form-field>label {
        padding-left: 0;
        margin-left: -2px;
    }
}
.mat-warn {
    &.mat-mdc-checkbox {
        --mdc-checkbox-selected-focus-icon-color: var(--dangerColor);
        --mdc-checkbox-selected-hover-icon-color: var(--dangerColor);
        --mdc-checkbox-selected-icon-color: var(--dangerColor);
        --mdc-checkbox-selected-focus-state-layer-color: var(--dangerColor);
        --mdc-checkbox-selected-hover-state-layer-color: var(--dangerColor);
        --mdc-checkbox-unselected-pressed-state-layer-color: var(--dangerColor);
        --mat-checkbox-label-text-color: var(--blackColor);
    }
}

// Mat Chips
.mat-mdc-chip {
    &.mat-accent {
        --mdc-chip-elevated-selected-container-color: var(--primaryColor);
        --mdc-chip-selected-label-text-color: var(--whiteColor);
        --mdc-chip-label-text-color: var(--blackColor);
        --mdc-chip-with-icon-icon-color: var(--blackColor);
        --mdc-chip-with-icon-selected-icon-color: var(--whiteColor);
    }
    &.mat-warn {
        --mdc-chip-elevated-selected-container-color: var(--dangerColor);
        --mdc-chip-selected-label-text-color: var(--whiteColor);
        --mdc-chip-label-text-color: var(--blackColor);
        --mdc-chip-with-icon-icon-color: var(--blackColor);
        --mdc-chip-with-icon-selected-icon-color: var(--whiteColor);
    }
}

// Mat Dialog
.mat-mdc-dialog-container {
    .h1, h1, .display-1, .h2, h2, .display-2, .h3, h3, .display-3, .h4, h4, .display-4, .h5, h5, .display-5, .h6, h6, .display-6 {
        font: {
            family: var(--fontFamily);
        };
    }
    &.mat-mdc-dialog-container-with-actions {
        .mat-mdc-dialog-content {
            padding: 25px;
        }
        .mat-mdc-dialog-title+.mat-mdc-dialog-content {
            padding-top: 25px;
        }
    }
    .mat-mdc-dialog-actions {
        padding: 20px 25px;
        border-top: 1px solid #e0e0e0;
    }
    .mat-mdc-dialog-title {
        margin-bottom: 0;
        padding: 20px 25px;
        border-bottom: 1px solid #e0e0e0;

        &::before {
            display: none;
        }
    }
}

// Mat List
.mat-accent {
    .mdc-list-item__start, .mdc-list-item__end {
        --mdc-radio-selected-focus-icon-color: var(--daxaColor);
        --mdc-radio-selected-hover-icon-color: var(--daxaColor);
        --mdc-radio-selected-icon-color: var(--daxaColor);
        --mdc-radio-selected-pressed-icon-color: var(--daxaColor);
    }
}
.mat-mdc-list-option {
    &.mat-accent {
        --mdc-checkbox-selected-focus-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-hover-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-pressed-icon-color: var(--daxaColor);
        --mdc-checkbox-selected-focus-state-layer-color: var(--daxaColor);
        --mdc-checkbox-selected-hover-state-layer-color: var(--daxaColor);
        --mdc-checkbox-selected-pressed-state-layer-color: var(--daxaColor);
    }
}
.mdc-list-item__secondary-text {
    margin-top: 3px;
}

// Mat Menu
.mat-mdc-menu-panel {
    height: auto;
    margin-top: 10px;
    max-width: 300px !important;
    min-width: 170px !important;
    overflow: hidden !important;
    border-radius: 10px !important;
    background-color: var(--whiteColor) !important;
    box-shadow: 0px 4px 34px rgba(101, 96, 240, 0.1) !important;

    .mat-mdc-menu-content {
        padding: 10px 0;
        
        .mat-mdc-menu-item {
            min-height: auto;
            padding: 9px 20px;
            color: var(--blackColor);
            transition: var(--transition);
            font: {
                weight: normal;
            };
            &:hover {
                color: var(--daxaColor);
            }
        }
    }
}

// Mat Radio
.mat-mdc-radio-button {
    &.mat-accent {
        --mdc-radio-selected-pressed-icon-color: var(--daxaColor);
        --mdc-radio-selected-focus-icon-color: var(--daxaColor);
        --mdc-radio-selected-hover-icon-color: var(--daxaColor);
        --mat-radio-checked-ripple-color: var(--daxaColor);
        --mdc-radio-selected-icon-color: var(--daxaColor);
        --mdc-radio-unselected-icon-color: #919aa3;

        &.primary {
            --mdc-radio-selected-pressed-icon-color: var(--primaryColor);
            --mdc-radio-selected-focus-icon-color: var(--primaryColor);
            --mdc-radio-selected-hover-icon-color: var(--primaryColor);
            --mat-radio-checked-ripple-color: var(--primaryColor);
            --mdc-radio-selected-icon-color: var(--primaryColor);
        }
        &.secondary {
            --mdc-radio-selected-pressed-icon-color: #6c757d;
            --mdc-radio-selected-focus-icon-color: #6c757d;
            --mdc-radio-selected-hover-icon-color: #6c757d;
            --mat-radio-checked-ripple-color: #6c757d;
            --mdc-radio-selected-icon-color: #6c757d;
        }
        &.success {
            --mdc-radio-selected-pressed-icon-color: var(--successColor);
            --mdc-radio-selected-focus-icon-color: var(--successColor);
            --mdc-radio-selected-hover-icon-color: var(--successColor);
            --mat-radio-checked-ripple-color: var(--successColor);
            --mdc-radio-selected-icon-color: var(--successColor);
        }
        &.info {
            --mdc-radio-selected-pressed-icon-color: var(--infoColor);
            --mdc-radio-selected-focus-icon-color: var(--infoColor);
            --mdc-radio-selected-hover-icon-color: var(--infoColor);
            --mat-radio-checked-ripple-color: var(--infoColor);
            --mdc-radio-selected-icon-color: var(--infoColor);
        }
        &.warning {
            --mdc-radio-selected-pressed-icon-color: var(--warningColor);
            --mdc-radio-selected-focus-icon-color: var(--warningColor);
            --mdc-radio-selected-hover-icon-color: var(--warningColor);
            --mat-radio-checked-ripple-color: var(--warningColor);
            --mdc-radio-selected-icon-color: var(--warningColor);
        }
        &.danger {
            --mdc-radio-selected-pressed-icon-color: var(--dangerColor);
            --mdc-radio-selected-focus-icon-color: var(--dangerColor);
            --mdc-radio-selected-hover-icon-color: var(--dangerColor);
            --mat-radio-checked-ripple-color: var(--dangerColor);
            --mdc-radio-selected-icon-color: var(--dangerColor);
        }
        &.light {
            --mdc-radio-selected-pressed-icon-color: #6c757d;
            --mdc-radio-selected-focus-icon-color: #6c757d;
            --mdc-radio-selected-hover-icon-color: #6c757d;
            --mat-radio-checked-ripple-color: #6c757d;
            --mdc-radio-selected-icon-color: #6c757d;
        }
        &.dark {
            --mdc-radio-selected-pressed-icon-color: #000000;
            --mdc-radio-selected-focus-icon-color: #000000;
            --mdc-radio-selected-hover-icon-color: #000000;
            --mat-radio-checked-ripple-color: #000000;
            --mdc-radio-selected-icon-color: #000000;
        }
    }
    .mdc-form-field {
        color: var(--blackColor);
    }
    .mdc-label {
        cursor: pointer;
    }
    .mdc-radio {
        margin: {
            top: -10px;
            left: -10px;
            right: -5px;
            bottom: -10px;
        };
    }
}

// Mat Slide Toggle
.mat-mdc-slide-toggle {
    &.mat-accent {
        --mdc-switch-selected-focus-state-layer-color: var(--daxaColor);
        --mdc-switch-selected-hover-state-layer-color: var(--daxaColor);
        --mdc-switch-selected-pressed-state-layer-color: var(--daxaColor);
        --mdc-switch-selected-focus-track-color: var(--daxaColor);
        --mdc-switch-selected-hover-track-color: var(--daxaColor);
        --mdc-switch-selected-pressed-track-color: var(--daxaColor);
        --mdc-switch-selected-track-color: var(--daxaColor);
        --mat-switch-track-outline-color: #D5D9E2;
        --mdc-switch-selected-icon-color: var(--blackColor);
        --mat-switch-disabled-unselected-track-outline-color: var(--blackColor);
        --mat-switch-label-text-color: var(--blackColor);
    }
    .mdc-label {
        margin-left: 5px;
    }
}

// Mat Slider
.mat-mdc-slider {
    width: 100% !important;
}

// Mat Stepper
.mat-stepper-vertical, .mat-stepper-horizontal {
    background-color: transparent !important;

    .mat-horizontal-content-container {
        padding: 0;
    }
    .mat-horizontal-stepper-header {
        height: auto;

        &:first-child {
            padding-left: 0;
        }
        &:last-child {
            padding-right: 0;
        }
    }
    .mat-horizontal-stepper-header-container {
        margin-bottom: 22px;
    }
    .mat-step-header {
        &:hover {
            &:not([aria-disabled]), &[aria-disabled=false] {
                background-color: transparent;
            }
        }
        &.cdk-keyboard-focused, &.cdk-program-focused {
            background-color: transparent;
        }
        &.mat-primary {
            --mat-stepper-header-selected-state-icon-background-color: var(--daxaColor);
            --mat-stepper-header-edit-state-icon-background-color: var(--daxaColor);
        }
    }
    .mat-vertical-stepper-header {
        padding: 0;
        margin-bottom: 22px;
    }
    .mat-stepper-vertical-line {
        &::before {
            bottom: 0;
            top: -20px;
            left: -4px;
        }
    }
    .mat-vertical-content-container {
        margin-left: 16px;
    }
    .mat-vertical-content {
        padding: 0 20px 25px 20px;
    }
    .mat-step-optional {
        margin-top: 5px;
    }
}
.mat-stepper-label-position-bottom {
    .mat-horizontal-stepper-header {
        padding: {
            top: 0 !important;
            bottom: 0 !important;
        };
        .mat-step-label {
            padding: 10px 0 0 0;
        }
        .mat-stepper-horizontal-line {
            top: 15px;
        }
        &::before, &::after {
            top: 15px;
        }
    }
}
.mat-stepper-header-position-bottom {
    .mat-horizontal-content-container {
        padding: 0 !important;
    }
    .mat-horizontal-stepper-header-container {
        margin: {
            bottom: 0 !important;
            top: 22px !important;
        };
    }
}

// Mat Tabs
.mat-mdc-tab-header {
    margin-bottom: 20px;
}
.mat-mdc-tab-group-inverted-header {
    .mat-mdc-tab-header {
        margin: {
            top: 20px;
            bottom: 0;
        };
    }
}

// Ratios
.ratio {
    position: relative;
    width: 100%;

    &::before {
        display: block;
        padding-top: var(--bs-aspect-ratio);
        content: "";
    }
    iframe {
        border: 0;
    }
}
.ratio>* {
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    position: absolute;
}
.ratio-1x1 {
    --bs-aspect-ratio: 100%;
}
.ratio-4x3 {
    --bs-aspect-ratio: 75%;
}
.ratio-16x9 {
    --bs-aspect-ratio: 56.25%;
}
.ratio-21x9 {
    --bs-aspect-ratio: 42.8571428571%;
}

// Color Picker
.color-picker {
    .button-area {
        button {
            border: 0;
            cursor: pointer;
            color: var(--whiteColor);
            background-color: var(--daxaColor);
        }
    }
}

// Mat Tabs
.mat-mdc-tab-group, .mat-mdc-tab-nav-bar {
    --mdc-tab-indicator-active-indicator-color: var(--daxaColor);
    --mat-tab-header-active-label-text-color: var(--daxaColor);
    --mat-tab-header-active-ripple-color: var(--daxaColor);
    --mat-tab-header-inactive-ripple-color: var(--daxaColor);
    --mat-tab-header-active-focus-label-text-color: var(--daxaColor);
    --mat-tab-header-active-hover-label-text-color: var(--daxaColor);
    --mat-tab-header-active-focus-indicator-color: var(--daxaColor);
    --mat-tab-header-active-hover-indicator-color: var(--daxaColor);
}

// Timepicker
[_nghost-ng-c2055447140] {
    --primary-font-family: var(--fontFamily) !important;
    --button-color: var(--daxaColor) !important;
    --dial-background-color: var(--daxaColor) !important;
    --dial-editable-active-color: var(--daxaColor) !important;
    --clock-hand-color: var(--daxaColor) !important;
}

// Alerts
.alert {
    --alert-bg: transparent;
    --alert-padding-x: 1rem;
    --alert-padding-y: 1rem;
    --alert-margin-bottom: 1rem;
    --alert-color: inherit;
    --alert-border-color: transparent;
    --alert-border: var(--border-width) solid var(--alert-border-color);
    --alert-border-radius: 0.375rem;
    --alert-link-color: inherit;
    position: relative;
    padding: var(--alert-padding-y) var(--alert-padding-x);
    margin-bottom: var(--alert-margin-bottom);
    color: var(--alert-color);
    background-color: var(--alert-bg);
    border: var(--alert-border);
    border-radius: var(--alert-border-radius);
    --daxa-text: var(--daxaColor);
    --primary-text: #0a58ca;
    --secondary-text: #6c757d;
    --success-text: #2ed47e;
    --info-text: #00cae3;
    --warning-text: #ffb264;
    --danger-text: #e74c3c;
    --light-text: #6c757d;
    --dark-text: #495057;
    --daxa-bg-subtle: rgba(15, 121, 243, 0.1);
    --primary-bg-subtle: rgba(121, 109, 246, 0.1);
    --secondary-bg-subtle: #f8f9fa;
    --success-bg-subtle: rgba(46, 212, 126, 0.1);
    --info-bg-subtle: rgba(0, 202, 227, 0.1);
    --warning-bg-subtle: rgba(255, 178, 100, 0.1);
    --danger-bg-subtle: rgba(231, 76, 60, 0.1);
    --light-bg-subtle: #fcfcfd;
    --dark-bg-subtle: #ced4da;
    --daxa-border-subtle: rgba(15, 121, 243, 0.2);
    --primary-border-subtle: rgba(121, 109, 246, 0.2);
    --secondary-border-subtle: #e9ecef;
    --success-border-subtle: rgba(46, 212, 126, 0.2);
    --info-border-subtle: rgba(0, 202, 227, 0.2);
    --warning-border-subtle: rgba(255, 178, 100, 0.2);
    --danger-border-subtle: rgba(231, 76, 60, 0.2);
    --light-border-subtle: #e9ecef;
    --dark-border-subtle: #adb5bd;
    --daxa-text: var(--daxaColor);
    --primary-text: #0a58ca;
    --secondary-text: #6c757d;
    --success-text: #2ed47e;
    --info-text: #00cae3;
    --warning-text: #ffb264;
    --danger-text: #e74c3c;
    --light-text: #6c757d;
    --dark-text: #495057;
    --border-width: 1px;
    --border-style: solid;
    --border-color: #dee2e6;
    --border-color-translucent: rgba(0, 0, 0, 0.175);
    --border-radius: 0.375rem;
    --border-radius-sm: 0.25rem;
    --border-radius-lg: 0.5rem;
    --border-radius-xl: 1rem;
    --border-radius-2xl: 2rem;
    --border-radius-pill: 5normal;

    i {
        font-size: 20px;
        margin-right: 5px;
    }
    button {
        cursor: pointer;
    }
}
.alert-daxa {
    --alert-color: var(--daxa-text);
    --alert-bg: var(--daxa-bg-subtle);
    --alert-border-color: var(--daxa-border-subtle);
    --alert-link-color: var(--daxa-text);
}
.alert-bg-daxa {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--daxa-text);
    --alert-border-color: var(--daxa-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-daxa {
    --alert-color: var(--daxa-text);
    --alert-bg: transparent;
    --alert-border-color: var(--daxa-text);
    --alert-link-color: var(--daxa-text);
}
.alert-primary {
    --alert-color: var(--primary-text);
    --alert-bg: var(--primary-bg-subtle);
    --alert-border-color: var(--primary-border-subtle);
    --alert-link-color: var(--primary-text);
}
.alert-bg-primary {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--primary-text);
    --alert-border-color: var(--primary-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-primary {
    --alert-color: var(--primary-text);
    --alert-bg: transparent;
    --alert-border-color: var(--primary-text);
    --alert-link-color: var(--primary-text);
}
.alert-secondary {
    --alert-color: var(--secondary-text);
    --alert-bg: var(--secondary-bg-subtle);
    --alert-border-color: var(--secondary-border-subtle);
    --alert-link-color: var(--secondary-text);
}
.alert-bg-secondary {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--secondary-text);
    --alert-border-color: var(--secondary-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-secondary {
    --alert-color: var(--secondary-text);
    --alert-bg: transparent;
    --alert-border-color: var(--secondary-text);
    --alert-link-color: var(--secondary-text);
}
.alert-success {
    --alert-color: var(--success-text);
    --alert-bg: var(--success-bg-subtle);
    --alert-border-color: var(--success-border-subtle);
    --alert-link-color: var(--success-text);
}
.alert-bg-success {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--success-text);
    --alert-border-color: var(--success-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-success {
    --alert-color: var(--success-text);
    --alert-bg: transparent;
    --alert-border-color: var(--success-text);
    --alert-link-color: var(--success-text);
}
.alert-danger {
    --alert-color: var(--danger-text);
    --alert-bg: var(--danger-bg-subtle);
    --alert-border-color: var(--danger-border-subtle);
    --alert-link-color: var(--danger-text);
}
.alert-bg-danger {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--danger-text);
    --alert-border-color: var(--danger-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-danger {
    --alert-color: var(--danger-text);
    --alert-bg: transparent;
    --alert-border-color: var(--danger-text);
    --alert-link-color: var(--danger-text);
}
.alert-warning {
    --alert-color: var(--warning-text);
    --alert-bg: var(--warning-bg-subtle);
    --alert-border-color: var(--warning-border-subtle);
    --alert-link-color: var(--warning-text);
}
.alert-bg-warning {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--warning-text);
    --alert-border-color: var(--warning-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-warning {
    --alert-color: var(--warning-text);
    --alert-bg: transparent;
    --alert-border-color: var(--warning-text);
    --alert-link-color: var(--warning-text);
}
.alert-info {
    --alert-color: var(--info-text);
    --alert-bg: var(--info-bg-subtle);
    --alert-border-color: var(--info-border-subtle);
    --alert-link-color: var(--info-text);
}
.alert-bg-info {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--info-text);
    --alert-border-color: var(--info-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-info {
    --alert-color: var(--info-text);
    --alert-bg: transparent;
    --alert-border-color: var(--info-text);
    --alert-link-color: var(--info-text);
}
.alert-light {
    --alert-color: var(--light-text);
    --alert-bg: var(--light-bg-subtle);
    --alert-border-color: var(--light-border-subtle);
    --alert-link-color: var(--light-text);
}
.alert-bg-light {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--light-text);
    --alert-border-color: var(--light-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-light {
    --alert-color: var(--light-text);
    --alert-bg: transparent;
    --alert-border-color: var(--light-text);
    --alert-link-color: var(--light-text);
}
.alert-dark {
    --alert-color: var(--dark-text);
    --alert-bg: var(--dark-bg-subtle);
    --alert-border-color: var(--dark-border-subtle);
    --alert-link-color: var(--dark-text);
}
.alert-bg-dark {
    --alert-color: var(--whiteColor);
    --alert-bg: var(--dark-text);
    --alert-border-color: var(--dark-text);
    --alert-link-color: var(--whiteColor);
}
.alert-outline-dark {
    --alert-color: var(--dark-text);
    --alert-bg: transparent;
    --alert-border-color: var(--dark-text);
    --alert-link-color: var(--dark-text);
}
.alert-link {
    font-weight: 700;
    color: var(--alert-link-color);
}

// Badge
.badge {
    --badge-padding-x: 12px;
    --badge-padding-y: 0.40em;
    --badge-font-size: 13px;
    --badge-font-weight: 600;
    --badge-color: #fff;
    --badge-border-radius: 0.375rem;
    display: inline-block;
    padding: var(--badge-padding-y) var(--badge-padding-x);
    font-size: var(--badge-font-size);
    font-weight: var(--badge-font-weight);
    line-height: 1;
    color: var(--badge-color);
    text-align: center;
    white-space: nowrap;
    vertical-align: baseline;
    border-radius: var(--badge-border-radius);
}
.text-bg-daxa {
    color: #fff!important;
    background-color: var(--daxaColor) !important;
}
.text-bg-primary {
    color: #fff!important;
    background-color: RGBA(13,110,253,var(--bg-opacity,1))!important;
}
.text-bg-secondary {
    color: #fff!important;
    background-color: RGBA(108,117,125,var(--bg-opacity,1))!important;
}
.text-bg-success {
    color: #fff!important;
    background-color: RGBA(25,135,84,var(--bg-opacity,1))!important;
}
.text-bg-danger {
    color: #fff!important;
    background-color: RGBA(220,53,69,var(--bg-opacity,1))!important;
}
.text-bg-warning {
    color: #000!important;
    background-color: RGBA(255,193,7,var(--bg-opacity,1))!important;
}
.text-bg-info {
    color: #000!important;
    background-color: RGBA(13,202,240,var(--bg-opacity,1))!important;
}
.text-bg-light {
    color: #000!important;
    background-color: RGBA(248,249,250,var(--bg-opacity,1))!important;
}
.text-bg-dark {
    color: #fff!important;
    background-color: RGBA(33,37,41,var(--bg-opacity,1))!important;
}
.text-outline-daxa {
    color: var(--daxaColor) !important;
    border: 1px solid var(--daxaColor) !important;
}
.text-outline-primary {
    color: RGBA(13,110,253,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(13,110,253,var(--bg-opacity,1))!important;
}
.text-outline-secondary {
    color: RGBA(108,117,125,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(108,117,125,var(--bg-opacity,1))!important;
}
.text-outline-success {
    color: RGBA(25,135,84,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(25,135,84,var(--bg-opacity,1))!important;
}
.text-outline-danger {
    color: RGBA(220,53,69,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(220,53,69,var(--bg-opacity,1))!important;
}
.text-outline-warning {
    color: RGBA(255,193,7,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(255,193,7,var(--bg-opacity,1))!important;
}
.text-outline-info {
    color: RGBA(13,202,240,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(13,202,240,var(--bg-opacity,1))!important;
}
.text-outline-light {
    color: RGBA(248,249,250,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(248,249,250,var(--bg-opacity,1))!important;
}
.text-outline-dark {
    color: RGBA(33,37,41,var(--bg-opacity,1))!important;
    border: 1px solid RGBA(33,37,41,var(--bg-opacity,1))!important;
}
.text-soft-daxa {
    color: var(--daxaColor) !important;
    background-color: rgba(117, 127, 239, 0.1) !important;
}
.text-soft-primary {
    color: RGBA(13,110,253,var(--bg-opacity,1))!important;
    background-color: #cfe2ff !important;
}
.text-soft-secondary {
    color: RGBA(108,117,125,var(--bg-opacity,1))!important;
    background-color: #f8f9fa !important;
}
.text-soft-success {
    color: RGBA(25,135,84,var(--bg-opacity,1))!important;
    background-color: #d1e7dd !important;
}
.text-soft-danger {
    color: RGBA(220,53,69,var(--bg-opacity,1))!important;
    background-color: #f8d7da !important;
}
.text-soft-warning {
    color: RGBA(255,193,7,var(--bg-opacity,1))!important;
    background-color: #fff3cd !important;
}
.text-soft-info {
    color: RGBA(13,202,240,var(--bg-opacity,1))!important;
    background-color: #cff4fc !important;
}
.text-soft-light {
    color: #000000 !important;
    background-color: #fcfcfd !important;
}
.text-soft-dark {
    color: RGBA(33,37,41,var(--bg-opacity,1))!important;
    background-color: #ced4da !important;
}
.mat-badge {
    --mat-badge-background-color: var(--daxaColor);
}
```

```scss
// _utilities.scss
// Display
.d-flex {
    display: flex !important;
}
.d-none {
    display: none !important;
}
.d-inline {
    display: inline !important;
}
.d-inline-block {
    display: inline-block !important;
}
.d-block {
    display: block !important;
}
.d-grid {
    display: grid !important;
}
.d-table {
    display: table !important;
}
.d-table-cell {
    display: table-cell !important;
}
.d-table-row {
    display: table-row !important;
}
.d-inline-flex {
    display: inline-flex !important;
}

// Align items
.align-items-start {
    align-items: start !important;
}
.align-items-center {
    align-items: center !important;
}
.align-items-end {
    align-items: end !important;
}

// Justify content
.justify-content-center {
    justify-content: center !important;
}
.justify-content-between {
    justify-content: space-between !important;
}
.justify-content-end {
    justify-content: end !important;
}

// Flex
.flex-column {
    flex-direction: column !important;
}
.flex-grow-1 {
    flex-grow: 1 !important;
}
.flex-wrap {
    flex-wrap: wrap !important;
}

// Text alignment
.text-center {
    text-align: center !important;
}
.text-left {
    text-align: left !important;
}
.text-right {
    text-align: right !important;
}

// Margin
.ml-auto {
    margin-left: auto !important;
}
.mr-auto {
    margin-right: auto !important;
}
.m-0 {
    margin: 0 !important;
}
.mr-0 {
    margin-left: 0 !important;
}
.mr-0 {
    margin-right: 0 !important;
}
.mt-0 {
    margin-top: 0 !important;
}
.mb-0 {
    margin-bottom: 0 !important;
}
.mb-5 {
    margin-bottom: 5px !important;
}
.mb-10 {
    margin-bottom: 10px !important;
}
.mb-12 {
    margin-bottom: 12px !important;
}
.mb-13 {
    margin-bottom: 13px !important;
}
.mb-15 {
    margin-bottom: 15px !important;
}
.mb-20 {
    margin-bottom: 20px !important;
}
.mt-5 {
    margin-top: 5px !important;
}
.mt-10 {
    margin-top: 10px !important;
}
.mt-15 {
    margin-top: 15px !important;
}
.mt-20 {
    margin-top: 20px !important;
}
.mr-15 {
    margin-right: 15px !important;
}

// Color
.bg-white {
    background-color: var(--whiteColor) !important;
}
.bg-black {
    background-color: var(--blackColor) !important;
}
.bg-daxa {
    background-color: var(--daxaColor) !important;
}
.bg-warning {
    background-color: var(--warningColor) !important;
}
.bg-success {
    background-color: var(--successColor) !important;
}
.bg-info {
    background-color: var(--infoColor) !important;
}
.bg-primary {
    background-color: var(--primaryColor) !important;
}
.bg-danger {
    background-color: var(--dangerColor) !important;
}
.bg-transparent {
    background-color: transparent !important;
}
.bg-gray {
    background-color: #f4f6fc !important;
}
.bg-gradient {
    background: linear-gradient(180deg, #5C4EDB 0%, #796DF6 100%) !important;
}
.text-white {
    color: var(--whiteColor) !important;
}
.text-black {
    color: var(--blackColor) !important;
}
.text-daxa {
    color: var(--daxaColor) !important;
}
.text-warning {
    color: var(--warningColor) !important;
}
.text-success {
    color: var(--successColor) !important;
}
.text-info {
    color: var(--infoColor) !important;
}
.text-primary {
    color: var(--primaryColor) !important;
}
.text-danger {
    color: var(--dangerColor) !important;
}
.text-body {
    color: var(--bodyColor) !important;
}
.text-muted {
    color: #8e8da1 !important;
}
.text-daxa-hover {
    &:hover {
        color: var(--daxaColor) !important;
    }
}

// Border
.border-none {
    border: none !important;
}

// Border Radius
.border-radius {
    border-radius: 10px !important;
}
.border-top-radius {
    border-radius: 10px 10px 0 0 !important;
}
.border-bottom-radius {
    border-radius: 0 0 10px 10px !important;
}
.rounded-circle {
    border-radius: 50% !important;
}
.rounded-pill {
    border-radius: 50rem !important;
}

// Padding
.p-0 {
    padding: 0 !important;
}
.pl-0 {
    padding-left: 0 !important;
}
.pr-0 {
    padding-right: 0 !important;
}
.pt-0 {
    padding-top: 0 !important;
}
.pb-0 {
    padding-bottom: 0 !important;
}
.ps-15 {
    padding-left: 15px !important;
}
.pe-15 {
    padding-right: 15px !important;
}
.pt-15 {
    padding-top: 15px !important;
}
.pb-15 {
    padding-bottom: 15px !important;
}

// Font weight
.fw-bold {
    font-weight: 700 !important;
}
.fw-semibold {
    font-weight: 600 !important;
}
.fw-medium {
    font-weight: 500 !important;
}
.fw-normal {
    font-weight: 400 !important;
}
.fw-light {
    font-weight: 300 !important;
}

// Font style
.fst-italic {
    font-style: italic !important;
}
.fst-normal {
    font-style: normal !important;
}

// Font Size
.fs-25 {
    font-size: 25px;
}
.fs-20 {
    font-size: 20px;
}
.fs-18 {
    font-size: 18px;
}

.fs-10 {
    font-size: 10px;
}

// Position
.position-static {
    position: static !important;
}
.position-relative {
    position: relative !important;
}
.position-absolute {
    position: absolute !important;
}
.position-fixed {
    position: fixed !important;
}
.position-sticky {
    position: sticky !important;
}

// Box shadow
.box-shadow {
    box-shadow: 0px 4px 20px rgba(47, 143, 232, 0.07) !important;
}

// Text Decoration
.text-decoration-none {
    text-decoration: none !important;
}
.text-decoration-underline {
    text-decoration: underline !important;
}

// Row
.row {
    display: flex;
    flex-wrap: wrap;
    margin: {
        left: -12.5px;
        right: -12.5px;
    };
    >* {
        width: 100%;
        flex-shrink: 0;
        max-width: 100%;
        padding: {
            left: 12.5px;
            right: 12.5px;
        };
    }
}

// Columns
.col-12 {
    flex: 0 0 auto;
    width: 100%;
}
.col-11 {
    flex: 0 0 auto;
    width: 91.66666667%;
}
.col-10 {
    flex: 0 0 auto;
    width: 83.33333333%;
}
.col-9 {
    flex: 0 0 auto;
    width: 75%;
}
.col-8 {
    flex: 0 0 auto;
    width: 66.66666667%;
}
.col-7 {
    flex: 0 0 auto;
    width: 58.33333333%;
}
.col-6 {
    flex: 0 0 auto;
    width: 50%;
}
.col-5 {
    flex: 0 0 auto;
    width: 41.66666667%;
}
.col-4 {
    flex: 0 0 auto;
    width: 33.33333333%;
}
.col-3 {
    flex: 0 0 auto;
    width: 25%;
}
.col-2\/5 {
    flex: 0 0 auto;
    width: 20%;
}
.col-2 {
    flex: 0 0 auto;
    width: 16.66666667%;
}
.col-1 {
    flex: 0 0 auto;
    width: 8.33333333%;
}

// Width
.w-auto {
    width: auto !important;
}
.w-100 {
    width: 100% !important;
}
.w-35 {
    width: 35px !important;
}
.w-45 {
    width: 45px !important;
}
.w-55 {
    width: 55px !important;
}
.w-65 {
    width: 65px !important;
}
.w-75 {
    width: 75px !important;
}
.w-85 {
    width: 85px !important;
}
.w-130 {
    width: 130px !important;
}
.w-110 {
    width: 110px !important;
}
.w-90 {
    width: 90px !important;
}
.w-70 {
    width: 70px !important;
}
.w-50 {
    width: 50px !important;
}
.min-w-auto {
    min-width: auto !important;
}

// Height
.h-auto {
    height: auto !important;
}
.h-100 {
    height: 100% !important;
}
.h-35 {
    height: 35px !important;
}
.h-45 {
    height: 45px !important;
}
.h-55 {
    height: 55px !important;
}
.h-65 {
    height: 65px !important;
}
.h-75 {
    height: 75px !important;
}
.h-85 {
    height: 85px !important;
}
.h-130 {
    height: 130px !important;
}
.h-110 {
    height: 110px !important;
}
.h-90 {
    height: 90px !important;
}
.h-70 {
    height: 70px !important;
}
.h-50 {
    height: 50px !important;
}

// Line height
.lh-1 {
    line-height: 1 !important;
}
.lh-35 {
    line-height: 35px !important;
}

// Sizing
.small, small {
    font-size: 70% !important;
}
.lead {
    font-size: 1.25rem !important;
    font-weight: 300 !important;
}

// List
.list-unstyled {
    list-style-type: none !important;
}

// Transition
.transition {
    transition: var(--transition) !important;
}

// Cursor
.cursor-pointer {
    cursor: pointer !important;
}

// Outline
.outline-0 {
    outline: 0 !important;
}

// Order
.order-1 {
    order: 1 !important;
}
.order-2 {
    order: 2 !important;
}
.order-3 {
    order: 3 !important;
}
.order-4 {
    order: 4 !important;
}
.order-5 {
    order: 5 !important;
}
.order-6 {
    order: 6 !important;
}
.order-7 {
    order: 7 !important;
}
.order-8 {
    order: 8 !important;
}
.order-9 {
    order: 9 !important;
}
.order-10 {
    order: 10 !important;
}
.order-11 {
    order: 11 !important;
}
.order-12 {
    order: 12 !important;
}

/* Min width 576px */
@media (min-width: 576px) {
    
    // Display
    .d-sm-flex {
        display: flex !important;
    }
    .d-sm-none {
        display: none !important;
    }
    .d-sm-inline {
        display: inline !important;
    }
    .d-sm-inline-block {
        display: inline-block !important;
    }
    .d-sm-block {
        display: block !important;
    }
    .d-sm-grid {
        display: grid !important;
    }
    .d-sm-table {
        display: table !important;
    }
    .d-sm-table-cell {
        display: table-cell !important;
    }
    .d-sm-table-row {
        display: table-row !important;
    }
    .d-sm-inline-flex {
        display: inline-flex !important;
    }

    // Columns
    .col-sm-12 {
        flex: 0 0 auto;
        width: 100%;
    }
    .col-sm-11 {
        flex: 0 0 auto;
        width: 91.66666667%;
    }
    .col-sm-10 {
        flex: 0 0 auto;
        width: 83.33333333%;
    }
    .col-sm-9 {
        flex: 0 0 auto;
        width: 75%;
    }
    .col-sm-8 {
        flex: 0 0 auto;
        width: 66.66666667%;
    }
    .col-sm-7 {
        flex: 0 0 auto;
        width: 58.33333333%;
    }
    .col-sm-6 {
        flex: 0 0 auto;
        width: 50%;
    }
    .col-sm-5 {
        flex: 0 0 auto;
        width: 41.66666667%;
    }
    .col-sm-4 {
        flex: 0 0 auto;
        width: 33.33333333%;
    }
    .col-sm-3 {
        flex: 0 0 auto;
        width: 25%;
    }
    .col-sm-2\/5 {
        flex: 0 0 auto;
        width: 20%;
    }
    .col-sm-2 {
        flex: 0 0 auto;
        width: 16.66666667%;
    }
    .col-sm-1 {
        flex: 0 0 auto;
        width: 8.33333333%;
    }

    // Order
    .order-sm-1 {
        order: 1 !important;
    }
    .order-sm-2 {
        order: 2 !important;
    }
    .order-sm-3 {
        order: 3 !important;
    }
    .order-sm-4 {
        order: 4 !important;
    }
    .order-sm-5 {
        order: 5 !important;
    }
    .order-sm-6 {
        order: 6 !important;
    }
    .order-sm-7 {
        order: 7 !important;
    }
    .order-sm-8 {
        order: 8 !important;
    }
    .order-sm-9 {
        order: 9 !important;
    }
    .order-sm-10 {
        order: 10 !important;
    }
    .order-sm-11 {
        order: 11 !important;
    }
    .order-sm-12 {
        order: 12 !important;
    }

}

/* Min width 768px */
@media (min-width: 768px) {
    
    // Display
    .d-md-flex {
        display: flex !important;
    }
    .d-md-none {
        display: none !important;
    }
    .d-md-inline {
        display: inline !important;
    }
    .d-md-inline-block {
        display: inline-block !important;
    }
    .d-md-block {
        display: block !important;
    }
    .d-md-grid {
        display: grid !important;
    }
    .d-md-table {
        display: table !important;
    }
    .d-md-table-cell {
        display: table-cell !important;
    }
    .d-md-table-row {
        display: table-row !important;
    }
    .d-md-inline-flex {
        display: inline-flex !important;
    }

    // Columns
    .col-md-12 {
        flex: 0 0 auto;
        width: 100%;
    }
    .col-md-11 {
        flex: 0 0 auto;
        width: 91.66666667%;
    }
    .col-md-10 {
        flex: 0 0 auto;
        width: 83.33333333%;
    }
    .col-md-9 {
        flex: 0 0 auto;
        width: 75%;
    }
    .col-md-8 {
        flex: 0 0 auto;
        width: 66.66666667%;
    }
    .col-md-7 {
        flex: 0 0 auto;
        width: 58.33333333%;
    }
    .col-md-6 {
        flex: 0 0 auto;
        width: 50%;
    }
    .col-md-5 {
        flex: 0 0 auto;
        width: 41.66666667%;
    }
    .col-md-4 {
        flex: 0 0 auto;
        width: 33.33333333%;
    }
    .col-md-3 {
        flex: 0 0 auto;
        width: 25%;
    }
    .col-md-2\/5 {
        flex: 0 0 auto;
        width: 20%;
    }
    .col-md-2 {
        flex: 0 0 auto;
        width: 16.66666667%;
    }
    .col-md-1 {
        flex: 0 0 auto;
        width: 8.33333333%;
    }
    .p-md-25 {
        padding: 25px !important;
    }

    // Height
    .h-100vh {
        height: 100vh !important;
    }

    // Order
    .order-md-1 {
        order: 1 !important;
    }
    .order-md-2 {
        order: 2 !important;
    }
    .order-md-3 {
        order: 3 !important;
    }
    .order-md-4 {
        order: 4 !important;
    }
    .order-md-5 {
        order: 5 !important;
    }
    .order-md-6 {
        order: 6 !important;
    }
    .order-md-7 {
        order: 7 !important;
    }
    .order-md-8 {
        order: 8 !important;
    }
    .order-md-9 {
        order: 9 !important;
    }
    .order-md-10 {
        order: 10 !important;
    }
    .order-md-11 {
        order: 11 !important;
    }
    .order-md-12 {
        order: 12 !important;
    }

}

/* Min width 992px */
@media (min-width: 992px) {

    // Display
    .d-lg-flex {
        display: flex !important;
    }
    .d-lg-none {
        display: none !important;
    }
    .d-lg-inline {
        display: inline !important;
    }
    .d-lg-inline-block {
        display: inline-block !important;
    }
    .d-lg-block {
        display: block !important;
    }
    .d-lg-grid {
        display: grid !important;
    }
    .d-lg-table {
        display: table !important;
    }
    .d-lg-table-cell {
        display: table-cell !important;
    }
    .d-lg-table-row {
        display: table-row !important;
    }
    .d-lg-inline-flex {
        display: inline-flex !important;
    }

    // Columns
    .col-lg-12 {
        flex: 0 0 auto;
        width: 100%;
    }
    .col-lg-11 {
        flex: 0 0 auto;
        width: 91.66666667%;
    }
    .col-lg-10 {
        flex: 0 0 auto;
        width: 83.33333333%;
    }
    .col-lg-9 {
        flex: 0 0 auto;
        width: 75%;
    }
    .col-lg-8 {
        flex: 0 0 auto;
        width: 66.66666667%;
    }
    .col-lg-7 {
        flex: 0 0 auto;
        width: 58.33333333%;
    }
    .col-lg-6 {
        flex: 0 0 auto;
        width: 50%;
    }
    .col-lg-5 {
        flex: 0 0 auto;
        width: 41.66666667%;
    }
    .col-lg-4 {
        flex: 0 0 auto;
        width: 33.33333333%;
    }
    .col-lg-3 {
        flex: 0 0 auto;
        width: 25%;
    }
    .col-lg-2\/5 {
        flex: 0 0 auto;
        width: 20%;
    }
    .col-lg-2 {
        flex: 0 0 auto;
        width: 16.66666667%;
    }
    .col-lg-1 {
        flex: 0 0 auto;
        width: 8.33333333%;
    }

    // Order
    .order-lg-1 {
        order: 1 !important;
    }
    .order-lg-2 {
        order: 2 !important;
    }
    .order-lg-3 {
        order: 3 !important;
    }
    .order-lg-4 {
        order: 4 !important;
    }
    .order-lg-5 {
        order: 5 !important;
    }
    .order-lg-6 {
        order: 6 !important;
    }
    .order-lg-7 {
        order: 7 !important;
    }
    .order-lg-8 {
        order: 8 !important;
    }
    .order-lg-9 {
        order: 9 !important;
    }
    .order-lg-10 {
        order: 10 !important;
    }
    .order-lg-11 {
        order: 11 !important;
    }
    .order-lg-12 {
        order: 12 !important;
    }

}

/* Min width 1200px */
@media (min-width: 1200px) {

    // Display
    .d-xl-flex {
        display: flex !important;
    }
    .d-xl-none {
        display: none !important;
    }
    .d-xl-inline {
        display: inline !important;
    }
    .d-xl-inline-block {
        display: inline-block !important;
    }
    .d-xl-block {
        display: block !important;
    }
    .d-xl-grid {
        display: grid !important;
    }
    .d-xl-table {
        display: table !important;
    }
    .d-xl-table-cell {
        display: table-cell !important;
    }
    .d-xl-table-row {
        display: table-row !important;
    }
    .d-xl-inline-flex {
        display: inline-flex !important;
    }

    // Columns
    .col-xl-12 {
        flex: 0 0 auto;
        width: 100%;
    }
    .col-xl-11 {
        flex: 0 0 auto;
        width: 91.66666667%;
    }
    .col-xl-10 {
        flex: 0 0 auto;
        width: 83.33333333%;
    }
    .col-xl-9 {
        flex: 0 0 auto;
        width: 75%;
    }
    .col-xl-8 {
        flex: 0 0 auto;
        width: 66.66666667%;
    }
    .col-xl-7 {
        flex: 0 0 auto;
        width: 58.33333333%;
    }
    .col-xl-6 {
        flex: 0 0 auto;
        width: 50%;
    }
    .col-xl-5 {
        flex: 0 0 auto;
        width: 41.66666667%;
    }
    .col-xl-4 {
        flex: 0 0 auto;
        width: 33.33333333%;
    }
    .col-xl-3 {
        flex: 0 0 auto;
        width: 25%;
    }
    .col-xl-2\/5 {
        flex: 0 0 auto;
        width: 20%;
    }
    .col-xl-2 {
        flex: 0 0 auto;
        width: 16.66666667%;
    }
    .col-xl-1 {
        flex: 0 0 auto;
        width: 8.33333333%;
    }

    // Order
    .order-xl-1 {
        order: 1 !important;
    }
    .order-xl-2 {
        order: 2 !important;
    }
    .order-xl-3 {
        order: 3 !important;
    }
    .order-xl-4 {
        order: 4 !important;
    }
    .order-xl-5 {
        order: 5 !important;
    }
    .order-xl-6 {
        order: 6 !important;
    }
    .order-xl-7 {
        order: 7 !important;
    }
    .order-xl-8 {
        order: 8 !important;
    }
    .order-xl-9 {
        order: 9 !important;
    }
    .order-xl-10 {
        order: 10 !important;
    }
    .order-xl-11 {
        order: 11 !important;
    }
    .order-xl-12 {
        order: 12 !important;
    }

}

/* Min width 1400px */
@media (min-width: 1400px) {

    // Display
    .d-xxl-flex {
        display: flex !important;
    }
    .d-xxl-none {
        display: none !important;
    }
    .d-xxl-inline {
        display: inline !important;
    }
    .d-xxl-inline-block {
        display: inline-block !important;
    }
    .d-xxl-block {
        display: block !important;
    }
    .d-xxl-grid {
        display: grid !important;
    }
    .d-xxl-table {
        display: table !important;
    }
    .d-xxl-table-cell {
        display: table-cell !important;
    }
    .d-xxl-table-row {
        display: table-row !important;
    }
    .d-xxl-inline-flex {
        display: inline-flex !important;
    }

    // Columns
    .col-xxl-12 {
        flex: 0 0 auto;
        width: 100%;
    }
    .col-xxl-11 {
        flex: 0 0 auto;
        width: 91.66666667%;
    }
    .col-xxl-10 {
        flex: 0 0 auto;
        width: 83.33333333%;
    }
    .col-xxl-9 {
        flex: 0 0 auto;
        width: 75%;
    }
    .col-xxl-8 {
        flex: 0 0 auto;
        width: 66.66666667%;
    }
    .col-xxl-7 {
        flex: 0 0 auto;
        width: 58.33333333%;
    }
    .col-xxl-6 {
        flex: 0 0 auto;
        width: 50%;
    }
    .col-xxl-5 {
        flex: 0 0 auto;
        width: 41.66666667%;
    }
    .col-xxl-4 {
        flex: 0 0 auto;
        width: 33.33333333%;
    }
    .col-xxl-3 {
        flex: 0 0 auto;
        width: 25%;
    }
    .col-xxl-2\/5 {
        flex: 0 0 auto;
        width: 20%;
    }
    .col-xxl-2 {
        flex: 0 0 auto;
        width: 16.66666667%;
    }
    .col-xxl-1 {
        flex: 0 0 auto;
        width: 8.33333333%;
    }

    // Order
    .order-xxl-1 {
        order: 1 !important;
    }
    .order-xxl-2 {
        order: 2 !important;
    }
    .order-xxl-3 {
        order: 3 !important;
    }
    .order-xxl-4 {
        order: 4 !important;
    }
    .order-xxl-5 {
        order: 5 !important;
    }
    .order-xxl-6 {
        order: 6 !important;
    }
    .order-xxl-7 {
        order: 7 !important;
    }
    .order-xxl-8 {
        order: 8 !important;
    }
    .order-xxl-9 {
        order: 9 !important;
    }
    .order-xxl-10 {
        order: 10 !important;
    }
    .order-xxl-11 {
        order: 11 !important;
    }
    .order-xxl-12 {
        order: 12 !important;
    }

}

/* Min width 1600px */
@media (min-width: 1600px) {

    // Display
    .d-xxxl-flex {
        display: flex !important;
    }
    .d-xxxl-none {
        display: none !important;
    }
    .d-xxxl-inline {
        display: inline !important;
    }
    .d-xxxl-inline-block {
        display: inline-block !important;
    }
    .d-xxxl-block {
        display: block !important;
    }
    .d-xxxl-grid {
        display: grid !important;
    }
    .d-xxxl-table {
        display: table !important;
    }
    .d-xxxl-table-cell {
        display: table-cell !important;
    }
    .d-xxxl-table-row {
        display: table-row !important;
    }
    .d-xxxl-inline-flex {
        display: inline-flex !important;
    }

    // Columns
    .col-xxxl-12 {
        flex: 0 0 auto;
        width: 100%;
    }
    .col-xxxl-11 {
        flex: 0 0 auto;
        width: 91.66666667%;
    }
    .col-xxxl-10 {
        flex: 0 0 auto;
        width: 83.33333333%;
    }
    .col-xxxl-9 {
        flex: 0 0 auto;
        width: 75%;
    }
    .col-xxxl-8 {
        flex: 0 0 auto;
        width: 66.66666667%;
    }
    .col-xxxl-7 {
        flex: 0 0 auto;
        width: 58.33333333%;
    }
    .col-xxxl-6 {
        flex: 0 0 auto;
        width: 50%;
    }
    .col-xxxl-5 {
        flex: 0 0 auto;
        width: 41.66666667%;
    }
    .col-xxxl-4 {
        flex: 0 0 auto;
        width: 33.33333333%;
    }
    .col-xxxl-3 {
        flex: 0 0 auto;
        width: 25%;
    }
    .col-xxxl-2\/5 {
        flex: 0 0 auto;
        width: 20%;
    }
    .col-xxxl-2 {
        flex: 0 0 auto;
        width: 16.66666667%;
    }
    .col-xxxl-1 {
        flex: 0 0 auto;
        width: 8.33333333%;
    }

    // Order
    .order-xxxl-1 {
        order: 1 !important;
    }
    .order-xxxl-2 {
        order: 2 !important;
    }
    .order-xxxl-3 {
        order: 3 !important;
    }
    .order-xxxl-4 {
        order: 4 !important;
    }
    .order-xxxl-5 {
        order: 5 !important;
    }
    .order-xxxl-6 {
        order: 6 !important;
    }
    .order-xxxl-7 {
        order: 7 !important;
    }
    .order-xxxl-8 {
        order: 8 !important;
    }
    .order-xxxl-9 {
        order: 9 !important;
    }
    .order-xxxl-10 {
        order: 10 !important;
    }
    .order-xxxl-11 {
        order: 11 !important;
    }
    .order-xxxl-12 {
        order: 12 !important;
    }

}
```