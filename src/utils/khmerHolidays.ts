export type KhmerHolidayCategory = 'national' | 'royal' | 'traditional' | 'international';

export interface KhmerHoliday {
  date: string; // YYYY-MM-DD
  khmerName: string;
  shortLabel: string;
  category: KhmerHolidayCategory;
  isOfficialHoliday: boolean;
  note?: string;
}

export const KHMER_HOLIDAY_CATEGORY_LABELS: Record<KhmerHolidayCategory, string> = {
  national: 'បុណ្យជាតិ',
  royal: 'ព្រះរាជពិធី',
  traditional: 'ប្រពៃណី / សាសនា',
  international: 'ទិវាអន្តរជាតិ',
};

const OFFICIAL_HOLIDAYS_BY_YEAR: Record<number, KhmerHoliday[]> = {
  2025: [
    {
      date: '2025-01-01',
      khmerName: 'ទិវាចូលឆ្នាំសកល',
      shortLabel: 'ចូលឆ្នាំសកល',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2025-01-07',
      khmerName: 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍',
      shortLabel: '៧ មករា',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2025-02-12',
      khmerName: 'ពិធីបុណ្យមាឃបូជា',
      shortLabel: 'មាឃបូជា',
      category: 'traditional',
      isOfficialHoliday: false,
      note: 'ពិធីបុណ្យសាសនាប្រពៃណី (មិនមែនជាថ្ងៃឈប់សម្រាកផ្លូវការ)',
    },
    {
      date: '2025-03-08',
      khmerName: 'ទិវាអន្តរជាតិនារី',
      shortLabel: 'ទិវានារី',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2025-04-14',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី១)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃមហាសង្ក្រាន្ត · ឈប់សម្រាក ៣ ថ្ងៃ (១៤–១៦ មេសា)',
    },
    {
      date: '2025-04-15',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី២)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃវ័នបត',
    },
    {
      date: '2025-04-16',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី៣)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃឡើងស័ក',
    },
    {
      date: '2025-05-01',
      khmerName: 'ទិវាពលកម្មអន្តរជាតិ',
      shortLabel: 'ទិវាពលកម្ម',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2025-05-11',
      khmerName: 'ពិធីបុណ្យវិសាខបូជា',
      shortLabel: 'វិសាខបូជា',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2025-05-14',
      khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
      shortLabel: 'ចម្រើនព្រះជន្ម',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2025-05-15',
      khmerName: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល',
      shortLabel: 'ច្រត់ព្រះនង្គ័ល',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2025-06-18',
      khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម សម្តេចព្រះមហាក្សត្រី នរោត្តម មុនិនាថ សីហនុ',
      shortLabel: 'ចម្រើនព្រះជន្មសម្តេចម៉ែ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2025-09-21',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឈប់សម្រាក ៣ ថ្ងៃ (២១–២៣ កញ្ញា)',
    },
    {
      date: '2025-09-22',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2025-09-23',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2025-09-24',
      khmerName: 'ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ',
      shortLabel: 'រដ្ឋធម្មនុញ្ញ',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2025-10-15',
      khmerName: 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ',
      shortLabel: 'ព្រះបរមរតនកោដ្ឋ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2025-10-29',
      khmerName: 'ព្រះរាជពិធីគ្រងព្រះបរមរាជសម្បត្តិ ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
      shortLabel: 'គ្រងរាជសម្បត្តិ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2025-11-04',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី១)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឈប់សម្រាក ៣ ថ្ងៃ (៤–៦ វិច្ឆិកា)',
    },
    {
      date: '2025-11-05',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី២)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2025-11-06',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី៣)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2025-11-09',
      khmerName: 'ទិវាបុណ្យឯករាជ្យជាតិ',
      shortLabel: 'ឯករាជ្យជាតិ',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2025-12-29',
      khmerName: 'ទិវាសន្តិភាពនៅកម្ពុជា',
      shortLabel: 'ទិវាសន្តិភាព',
      category: 'national',
      isOfficialHoliday: true,
    },
  ],
  2026: [
    {
      date: '2026-01-01',
      khmerName: 'ទិវាចូលឆ្នាំសកល',
      shortLabel: 'ចូលឆ្នាំសកល',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2026-01-07',
      khmerName: 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍',
      shortLabel: '៧ មករា',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2026-02-02',
      khmerName: 'ពិធីបុណ្យមាឃបូជា',
      shortLabel: 'មាឃបូជា',
      category: 'traditional',
      isOfficialHoliday: false,
      note: 'ពិធីបុណ្យសាសនាប្រពៃណី (មិនមែនជាថ្ងៃឈប់សម្រាកផ្លូវការ)',
    },
    {
      date: '2026-03-08',
      khmerName: 'ទិវាអន្តរជាតិនារី',
      shortLabel: 'ទិវានារី',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2026-04-14',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី១)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃមហាសង្ក្រាន្ត · ឈប់សម្រាក ៣ ថ្ងៃ (១៤–១៦ មេសា)',
    },
    {
      date: '2026-04-15',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី២)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃវ័នបត',
    },
    {
      date: '2026-04-16',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី៣)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃឡើងស័ក',
    },
    {
      date: '2026-05-01',
      khmerName: 'ទិវាពលកម្មអន្តរជាតិ និងពិធីបុណ្យវិសាខបូជា',
      shortLabel: 'ពលកម្ម · វិសាខបូជា',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឆ្នាំ ២០២៦ ត្រូវចំថ្ងៃតែមួយជាមួយទិវាពលកម្មអន្តរជាតិ',
    },
    {
      date: '2026-05-05',
      khmerName: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល',
      shortLabel: 'ច្រត់ព្រះនង្គ័ល',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2026-05-14',
      khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
      shortLabel: 'ចម្រើនព្រះជន្ម',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2026-06-18',
      khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម សម្តេចព្រះមហាក្សត្រី នរោត្តម មុនិនាថ សីហនុ',
      shortLabel: 'ចម្រើនព្រះជន្មសម្តេចម៉ែ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2026-09-24',
      khmerName: 'ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ',
      shortLabel: 'រដ្ឋធម្មនុញ្ញ',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2026-10-10',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឈប់សម្រាក ៣ ថ្ងៃ (១០–១២ តុលា)',
    },
    {
      date: '2026-10-11',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2026-10-12',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2026-10-15',
      khmerName: 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ',
      shortLabel: 'ព្រះបរមរតនកោដ្ឋ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2026-10-29',
      khmerName: 'ព្រះរាជពិធីគ្រងព្រះបរមរាជសម្បត្តិ ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
      shortLabel: 'គ្រងរាជសម្បត្តិ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2026-11-09',
      khmerName: 'ទិវាបុណ្យឯករាជ្យជាតិ',
      shortLabel: 'ឯករាជ្យជាតិ',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2026-11-23',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី១)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឈប់សម្រាក ៣ ថ្ងៃ (២៣–២៥ វិច្ឆិកា)',
    },
    {
      date: '2026-11-24',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី២)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2026-11-25',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី៣)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2026-12-29',
      khmerName: 'ទិវាសន្តិភាពនៅកម្ពុជា',
      shortLabel: 'ទិវាសន្តិភាព',
      category: 'national',
      isOfficialHoliday: true,
    },
  ],
  2027: [
    {
      date: '2027-01-01',
      khmerName: 'ទិវាចូលឆ្នាំសកល',
      shortLabel: 'ចូលឆ្នាំសកល',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2027-01-07',
      khmerName: 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍',
      shortLabel: '៧ មករា',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2027-02-21',
      khmerName: 'ពិធីបុណ្យមាឃបូជា',
      shortLabel: 'មាឃបូជា',
      category: 'traditional',
      isOfficialHoliday: false,
      note: 'ពិធីបុណ្យសាសនាប្រពៃណី (មិនមែនជាថ្ងៃឈប់សម្រាកផ្លូវការ)',
    },
    {
      date: '2027-03-08',
      khmerName: 'ទិវាអន្តរជាតិនារី',
      shortLabel: 'ទិវានារី',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2027-04-14',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី១)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃមហាសង្ក្រាន្ត · ឈប់សម្រាក ៣ ថ្ងៃ (១៤–១៦ មេសា)',
    },
    {
      date: '2027-04-15',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី២)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃវ័នបត',
    },
    {
      date: '2027-04-16',
      khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី៣)',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ថ្ងៃឡើងស័ក',
    },
    {
      date: '2027-05-01',
      khmerName: 'ទិវាពលកម្មអន្តរជាតិ',
      shortLabel: 'ទិវាពលកម្ម',
      category: 'international',
      isOfficialHoliday: true,
    },
    {
      date: '2027-05-14',
      khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
      shortLabel: 'ចម្រើនព្រះជន្ម',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2027-05-20',
      khmerName: 'ពិធីបុណ្យវិសាខបូជា',
      shortLabel: 'វិសាខបូជា',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2027-05-24',
      khmerName: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល',
      shortLabel: 'ច្រត់ព្រះនង្គ័ល',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2027-06-18',
      khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម សម្តេចព្រះមហាក្សត្រី នរោត្តម មុនិនាថ សីហនុ',
      shortLabel: 'ចម្រើនព្រះជន្មសម្តេចម៉ែ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2027-09-24',
      khmerName: 'ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ',
      shortLabel: 'រដ្ឋធម្មនុញ្ញ',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2027-09-29',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឈប់សម្រាក ៣ ថ្ងៃ (២៩ កញ្ញា – ១ តុលា)',
    },
    {
      date: '2027-09-30',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2027-10-01',
      khmerName: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2027-10-15',
      khmerName: 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ',
      shortLabel: 'ព្រះបរមរតនកោដ្ឋ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2027-10-29',
      khmerName: 'ព្រះរាជពិធីគ្រងព្រះបរមរាជសម្បត្តិ ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
      shortLabel: 'គ្រងរាជសម្បត្តិ',
      category: 'royal',
      isOfficialHoliday: true,
    },
    {
      date: '2027-11-09',
      khmerName: 'ទិវាបុណ្យឯករាជ្យជាតិ',
      shortLabel: 'ឯករាជ្យជាតិ',
      category: 'national',
      isOfficialHoliday: true,
    },
    {
      date: '2027-11-12',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី១)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
      note: 'ឈប់សម្រាក ៣ ថ្ងៃ (១២–១៤ វិច្ឆិកា)',
    },
    {
      date: '2027-11-13',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី២)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2027-11-14',
      khmerName: 'ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (ថ្ងៃទី៣)',
      shortLabel: 'បុណ្យអុំទូក',
      category: 'traditional',
      isOfficialHoliday: true,
    },
    {
      date: '2027-12-29',
      khmerName: 'ទិវាសន្តិភាពនៅកម្ពុជា',
      shortLabel: 'ទិវាសន្តិភាព',
      category: 'national',
      isOfficialHoliday: true,
    },
  ],
};

// Recurring fixed-date Cambodian public holidays for years outside 2025-2027
const FIXED_RECURRING_TEMPLATE: Array<Omit<KhmerHoliday, 'date'> & { monthDay: string }> = [
  {
    monthDay: '01-01',
    khmerName: 'ទិវាចូលឆ្នាំសកល',
    shortLabel: 'ចូលឆ្នាំសកល',
    category: 'international',
    isOfficialHoliday: true,
  },
  {
    monthDay: '01-07',
    khmerName: 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍',
    shortLabel: '៧ មករា',
    category: 'national',
    isOfficialHoliday: true,
  },
  {
    monthDay: '03-08',
    khmerName: 'ទិវាអន្តរជាតិនារី',
    shortLabel: 'ទិវានារី',
    category: 'international',
    isOfficialHoliday: true,
  },
  {
    monthDay: '04-14',
    khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី១)',
    shortLabel: 'ចូលឆ្នាំខ្មែរ',
    category: 'traditional',
    isOfficialHoliday: true,
  },
  {
    monthDay: '04-15',
    khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី២)',
    shortLabel: 'ចូលឆ្នាំខ្មែរ',
    category: 'traditional',
    isOfficialHoliday: true,
  },
  {
    monthDay: '04-16',
    khmerName: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី៣)',
    shortLabel: 'ចូលឆ្នាំខ្មែរ',
    category: 'traditional',
    isOfficialHoliday: true,
  },
  {
    monthDay: '05-01',
    khmerName: 'ទិវាពលកម្មអន្តរជាតិ',
    shortLabel: 'ទិវាពលកម្ម',
    category: 'international',
    isOfficialHoliday: true,
  },
  {
    monthDay: '05-14',
    khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
    shortLabel: 'ចម្រើនព្រះជន្ម',
    category: 'royal',
    isOfficialHoliday: true,
  },
  {
    monthDay: '06-18',
    khmerName: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម សម្តេចព្រះមហាក្សត្រី នរោត្តម មុនិនាថ សីហនុ',
    shortLabel: 'ចម្រើនព្រះជន្មសម្តេចម៉ែ',
    category: 'royal',
    isOfficialHoliday: true,
  },
  {
    monthDay: '09-24',
    khmerName: 'ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ',
    shortLabel: 'រដ្ឋធម្មនុញ្ញ',
    category: 'national',
    isOfficialHoliday: true,
  },
  {
    monthDay: '10-15',
    khmerName: 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ',
    shortLabel: 'ព្រះបរមរតនកោដ្ឋ',
    category: 'royal',
    isOfficialHoliday: true,
  },
  {
    monthDay: '10-29',
    khmerName: 'ព្រះរាជពិធីគ្រងព្រះបរមរាជសម្បត្តិ ព្រះករុណា ព្រះបាទសម្តេចព្រះបរមនាថ នរោត្តម សីហមុនី',
    shortLabel: 'គ្រងរាជសម្បត្តិ',
    category: 'royal',
    isOfficialHoliday: true,
  },
  {
    monthDay: '11-09',
    khmerName: 'ទិវាបុណ្យឯករាជ្យជាតិ',
    shortLabel: 'ឯករាជ្យជាតិ',
    category: 'national',
    isOfficialHoliday: true,
  },
  {
    monthDay: '12-29',
    khmerName: 'ទិវាសន្តិភាពនៅកម្ពុជា',
    shortLabel: 'ទិវាសន្តិភាព',
    category: 'national',
    isOfficialHoliday: true,
  },
];

export const VERIFIED_HOLIDAY_YEARS = [2025, 2026, 2027] as const;

export function isVerifiedHolidayYear(year: number): boolean {
  return Object.prototype.hasOwnProperty.call(OFFICIAL_HOLIDAYS_BY_YEAR, year);
}

export function getHolidaysForYear(year: number): KhmerHoliday[] {
  const exact = OFFICIAL_HOLIDAYS_BY_YEAR[year];
  if (exact) return exact;

  return FIXED_RECURRING_TEMPLATE.map((item) => ({
    date: `${year}-${item.monthDay}`,
    khmerName: item.khmerName,
    shortLabel: item.shortLabel,
    category: item.category,
    isOfficialHoliday: item.isOfficialHoliday,
    note: item.note,
  }));
}

export function getHolidaysForMonth(monthKey: string): KhmerHoliday[] {
  const [yearStr] = monthKey.split('-');
  const year = Number(yearStr);
  if (Number.isNaN(year)) return [];
  return getHolidaysForYear(year).filter((h) => h.date.startsWith(`${monthKey}-`));
}

export function getHolidayByDate(isoDate: string): KhmerHoliday | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return undefined;
  const year = Number(isoDate.slice(0, 4));
  return getHolidaysForYear(year).find((h) => h.date === isoDate);
}
