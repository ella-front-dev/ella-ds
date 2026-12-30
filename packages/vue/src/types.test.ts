import type { AlertRole as CoreAlertRole, AlertVariant as CoreAlertVariant, BadgeVariant as CoreBadgeVariant, ButtonVariant as CoreButtonVariant, CardShadow as CoreCardShadow, ControlSize as CoreControlSize, SkeletonVariant as CoreSkeletonVariant, ColorMode as CoreColorMode, Rule as CoreRule, ResolvedColorMode as CoreResolvedColorMode, LinkTone as CoreLinkTone, LinkUnderline as CoreLinkUnderline, TableAlign as CoreTableAlign, TableDensity as CoreTableDensity, TableColumn as CoreTableColumn, DisclosureHeadingLevel as CoreDisclosureHeadingLevel, TabItem as CoreTabItem, DatePickerLabels as CoreDatePickerLabels, DateRangeValue as CoreDateRangeValue, DateRangeLabels as CoreDateRangeLabels } from '@ella-ds/core';
import { describe, expectTypeOf, it } from 'vitest';
import type { AlertRole, AlertVariant, BadgeVariant, ButtonVariant, CardShadow, ColorMode, ControlSize, ResolvedColorMode, Rule, SkeletonVariant, LinkTone, LinkUnderline, TableAlign, TableDensity, TableColumn, DisclosureHeadingLevel, TabItem, DatePickerLabels, DateRangeValue, DateRangeLabels } from './types';

// 타입 검사(vue-tsc --noEmit)가 이 파일에서 두 타입이 같은지 확인한다. core가 바뀌면 빌드가 실패한다
describe('공개 타입이 core와 같다', () => {
  it('ButtonVariant', () => {
    expectTypeOf<ButtonVariant>().toEqualTypeOf<CoreButtonVariant>();
  });
  it('BadgeVariant', () => {
    expectTypeOf<BadgeVariant>().toEqualTypeOf<CoreBadgeVariant>();
  });
  it('AlertVariant·AlertRole', () => {
    expectTypeOf<AlertVariant>().toEqualTypeOf<CoreAlertVariant>();
    expectTypeOf<AlertRole>().toEqualTypeOf<CoreAlertRole>();
  });
  it('CardShadow', () => {
    expectTypeOf<CardShadow>().toEqualTypeOf<CoreCardShadow>();
  });
  it('SkeletonVariant', () => {
    expectTypeOf<SkeletonVariant>().toEqualTypeOf<CoreSkeletonVariant>();
  });
  it('ControlSize', () => {
    expectTypeOf<ControlSize>().toEqualTypeOf<CoreControlSize>();
  });
  it('Rule', () => {
    expectTypeOf<Rule>().toEqualTypeOf<CoreRule>();
  });
  it('ColorMode', () => {
    expectTypeOf<ColorMode>().toEqualTypeOf<CoreColorMode>();
    expectTypeOf<ResolvedColorMode>().toEqualTypeOf<CoreResolvedColorMode>();
  });
  it('LinkTone·LinkUnderline', () => {
    expectTypeOf<LinkTone>().toEqualTypeOf<CoreLinkTone>();
    expectTypeOf<LinkUnderline>().toEqualTypeOf<CoreLinkUnderline>();
  });
  it('TableAlign·TableDensity', () => {
    expectTypeOf<TableAlign>().toEqualTypeOf<CoreTableAlign>();
    expectTypeOf<TableDensity>().toEqualTypeOf<CoreTableDensity>();
  });
  it('TableColumn', () => {
    expectTypeOf<TableColumn>().toEqualTypeOf<CoreTableColumn>();
  });
  it('DisclosureHeadingLevel', () => {
    expectTypeOf<DisclosureHeadingLevel>().toEqualTypeOf<CoreDisclosureHeadingLevel>();
  });
  it('TabItem', () => {
    expectTypeOf<TabItem>().toEqualTypeOf<CoreTabItem>();
  });
  it('DatePickerLabels', () => {
    expectTypeOf<DatePickerLabels>().toEqualTypeOf<CoreDatePickerLabels>();
  });
  it('DateRangeValue·DateRangeLabels', () => {
    expectTypeOf<DateRangeValue>().toEqualTypeOf<CoreDateRangeValue>();
    expectTypeOf<DateRangeLabels>().toEqualTypeOf<CoreDateRangeLabels>();
  });
});
