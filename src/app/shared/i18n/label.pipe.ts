import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/** Giá trị lưu trong Firestore giữ nguyên tiếng Việt, chỉ dịch nhãn hiển thị. */
const KEYS: Record<string, string> = {
  'Phục vụ': 'jobTypeService', 'Bán hàng': 'jobTypeSales', 'Gia sư': 'jobTypeTutor',
  'Giao hàng': 'jobTypeDelivery', 'Khác': 'jobTypeOther',
  'Sáng': 'shiftMorning', 'Chiều': 'shiftAfternoon', 'Tối': 'shiftEvening',
  T2: 'monday', T3: 'tuesday', T4: 'wednesday', T5: 'thursday', T6: 'friday', T7: 'saturday', CN: 'sunday',
};

/** Dịch một giá trị hoặc danh sách giá trị (ca dạng `T2-Sáng` được dịch từng phần). */
export function translateLabel(
  translate: TranslateService,
  value: string | readonly string[],
): string {
  const list = typeof value === 'string' ? [value] : value;
  return list
    .map((item) => {
      const parts = item.split('-');
      return parts.length > 1
        ? parts.map((part) => translatePart(translate, part)).join(' – ')
        : translatePart(translate, item);
    })
    .join(', ');
}

function translatePart(translate: TranslateService, value: string): string {
  const key = KEYS[value.trim()];
  return key ? translate.instant(key) : value;
}

@Pipe({ name: 'label', pure: false })
export class LabelPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(value: string | readonly string[]): string {
    return translateLabel(this.translate, value);
  }
}
