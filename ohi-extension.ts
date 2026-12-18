/**
 * 표준 두벌식의 두겹이 기능과 두줄이의 겹받침 갈마들이를 쓸 수 있게 합니다.
 * 자판 배열을 읽는 OHI의 여러 함수가 같은 결과를 얻도록,
 * 자판 정보의 layout 속성이 가리키는 배열을 기능의 켜짐·꺼짐에 따라 바꿉니다.
 *
 * ohi.js에서는 일반 두벌식 입력과 글쇠 이벤트를 연결하는 진입점만 정해진 곳에서 부릅니다.
 * OHI의 기존 함수를 덮어쓰지는 않습니다.
 *
 * 부분 모아치기(초중성 모아치기)는 OHI의 눌림·해제 상태를 재사용해 별도의 입력 순서 정정으로 처리합니다.
 * 대체 시프트는 한글 조합 중에 앞에 친 글자를 윗글쇠로 바꾸며, 기존 Shift의 동작을 바꾸지 않습니다.
 * 쓰이는 범위: 요즘 한글 모아쓰기.
 * 옛한글·첫가끝 강제 입력·풀어쓰기는 기존 OHI의 처리 방식을 그대로 사용합니다.
 */

type HTMLInputTarget = HTMLInputElement | HTMLTextAreaElement;
type OHIKeyboardEvent = KeyboardEvent | 0;
type OHIInputEvent = OHIKeyboardEvent | MouseEvent;
type OHIInsertMode = number | boolean | number[] | string;
type OHICompositionState = number[] | 0;
type OHIJamoKind = 0 | 1 | 2;
type OHISwitch = number | boolean | string;
type OHIKeyLayout = (number | number[])[];
type OHIExtendedLayout = (number | number[] | number[][])[];
type OHIChordCombination = { phonemes: number[]; char: number };
type OHIPhonemeAbbreviation = { phonemes: number[]; chars: number[] };
type OHIKeyAbbreviation = { keys: string[]; chars: number[]; prev_keys?: string[]; class?: string[]; prev_class?: string[] };
type OHILayoutInfo = {
    KE: string;
    type_name: string;
    full_name?: string;
    layout: OHIKeyLayout;
    sublayout?: number[];
    capslock_layout?: OHIKeyLayout;
    capslock_sublayout?: number[];
    extended_hangeul_layout?: OHIExtendedLayout;
    extended_sign_layout?: OHIExtendedLayout | null;
    capslock_extended_sign_layout?: OHIExtendedLayout | null;
    hangeul_combination_table?: number[][];
    hangeul_convenience_combination_table?: number[][];
    character_combination_table?: number[][];
    moachigi_hangeul_combination_table?: OHIChordCombination[];
    ieochigi_hangeul_abbreviation_table?: OHIPhonemeAbbreviation[];
    moachigi_hangeul_abbreviation_table?: OHIPhonemeAbbreviation[];
    moachigi_multikey_abbreviation_table?: OHIKeyAbbreviation[];
    old_hangeul_layout_type_name?: string;
    link?: string;
    virtual_typewriter_font?: string;
};

declare var Ko_type: string;
declare var ohi_KE: string;
declare var option: {
    sunalae: number | boolean;
    only_NFD_hangeul_encoding: number | boolean;
    phonemic_writing: number | boolean;
    [name: string]: any;
};
// 본체에서는 잠깐 0을 넣기도 하지만, 확장 진입점에서는 조합 배열로 돌아온 상태입니다.
declare var ohiQ: Exclude<OHICompositionState, 0>;
declare var ohiRQ: number[];
declare var prev_ohiQ: number[];
declare var prev_ohiRQ: number[];
declare var NFD_stack: {
    (): void;
    phoneme: number[];
    phoneme_R: number[];
    combined_phoneme: number[];
};
declare var pressed_keys: number[];
declare var pressing_keys: number;
declare var moachigi_target: HTMLInputTarget | null;
declare var moachigi_held_keys: Set<string>;
declare function ohi_physical_key(e: KeyboardEvent): string;
declare function register_moachigi_key(f: HTMLInputTarget, physical: string, key: number): void;
declare function moachigi_unknown_keyup(e: KeyboardEvent, physical: string): boolean;
declare function release_moachigi_key(physical: string): boolean;
declare function clear_moachigi_keys(): void;
declare function ohiHangeul2(f: HTMLInputTarget, e: OHIInputEvent, key: number): void;
declare var compatibility_ggeut: number[];
declare function convert_into_ohi_hangeul_phoneme(c: number): number;
declare function convert_into_unicode_hangeul_phoneme(c: number): number;
declare function ohiDoubleJamo(kind: OHIJamoKind, first: number, second: number): number;
declare function find_layout_info(language: string, type: string): OHILayoutInfo | false;
declare function find_current_layout(): OHIKeyLayout;
declare function is_old_hangeul_input(): boolean;
declare function is_phonemic_writing_input(): boolean;
declare function ohiInsert(f: HTMLInputTarget, m: OHIInsertMode, q: number[] | number): true | void;
declare function complete_hangeul_syllable(f?: HTMLInputTarget | null): void;
declare function show_keyboard_layout(type?: OHISwitch): false | void;
declare function show_keyboard_layout_info(): void;
declare function show_options(): void;
declare function inputText_focus(f?: HTMLElement | null): void;
declare function ohiKeyswap(e: KeyboardEvent, key: number): number;
declare function tableKey_press(key: number): void;

namespace OHIExtension {
    type SupportedLayout = '2-KSX5002' | '2-Dujule';
    // 두 자판 모두 덧붙임 기능이 없는 바탕 배열을 그대로 남겨 둡니다.
    // 기능을 켤 때만 원래 배열을 베낀 것에 겹받침과 윗글쇠 기호를 둡니다.
    // OHI가 조회하는 자판 정보(info)는 그대로 두고 layout 속성만 바꾸므로
    // 글자 입력과 화면 자판이 같은 배열을 사용합니다.
    type LayoutVariants = {
        info: OHILayoutInfo;
        disabled: OHIKeyLayout; // 덧붙인 기능을 껐을 때: 두 자판 모두 원래 배열
        enabled: OHIKeyLayout; // 덧붙인 기능을 켰을 때: 원래 배열을 복사하고 겹받침과 기호를 더한 배열
    };
    const variants: Partial<Record<SupportedLayout, LayoutVariants>> = {};

    /**
     * 두 자판의 켜짐·꺼짐 배열을 맨 처음 한 번 마련합니다.
     * variants에 이미 저장된 자판은 거듭 만들지 않습니다.
     * find_layout_info()가 아직 자판을 찾지 못했다면 다음에 부를 때 다시 찾아봅니다.
     *
     * OHI 배열은 ASCII 33번(!)부터 시작하므로, 글쇠의 문자 코드에서 33을 뺀 값을 배열의 자리 번호로 씁니다.
     * 대문자 I/J/K/L은 시프트 윗글쇠입니다.
     */
    function initializeLayouts() {
        if (!variants['2-KSX5002']) {
            const info = find_layout_info('Ko', '2-KSX5002');
            if (info) {
                const enabled = info.layout.slice();
                enabled['I'.charCodeAt(0) - 33] = 0x11BB; // ㅆ
                enabled['J'.charCodeAt(0) - 33] = 0x11AD; // ㄶ
                enabled['K'.charCodeAt(0) - 33] = 0x11B9; // ㅄ
                enabled['L'.charCodeAt(0) - 33] = 0x11B0; // ㄺ
                // 윗글쇠 기호를 더합니다.
                enabled['A'.charCodeAt(0) - 33] = 0x2194; // ↔
                enabled['B'.charCodeAt(0) - 33] = 0x25BD; // ▽
                enabled['C'.charCodeAt(0) - 33] = 0x2192; // →
                enabled['D'.charCodeAt(0) - 33] = 0x2661; // ♡
                enabled['F'.charCodeAt(0) - 33] = 0x25A1; // □
                enabled['G'.charCodeAt(0) - 33] = 0x25CE; // ◎
                enabled['H'.charCodeAt(0) - 33] = 0x203B; // ※
                enabled['M'.charCodeAt(0) - 33] = 0x2026; // …
                enabled['N'.charCodeAt(0) - 33] = 0xB7; // ·
                enabled['S'.charCodeAt(0) - 33] = 0x2191; // ↑
                enabled['U'.charCodeAt(0) - 33] = 0x25CB; // ○
                enabled['V'.charCodeAt(0) - 33] = 0x25B3; // △
                enabled['X'.charCodeAt(0) - 33] = 0x2193; // ↓
                enabled['Y'.charCodeAt(0) - 33] = 0xD7; // ×
                enabled['Z'.charCodeAt(0) - 33] = 0x2190; // ←
                variants['2-KSX5002'] = { info, disabled: info.layout, enabled };
            }
        }

        if (!variants['2-Dujule']) {
            const info = find_layout_info('Ko', '2-Dujule');
            if (info) {
                // 표준 두벌식과 마찬가지로 복사본에만 겹받침과 윗글쇠 기호를 더합니다.
                const enabled = info.layout.slice();
                enabled['I'.charCodeAt(0) - 33] = 0x11B9; // ㅄ
                enabled['J'.charCodeAt(0) - 33] = 0x11AD; // ㄶ
                enabled['K'.charCodeAt(0) - 33] = 0x11B0; // ㄺ
                enabled['L'.charCodeAt(0) - 33] = 0x11A9; // ㄲ
                // 윗글쇠 기호를 더합니다.
                enabled['A'.charCodeAt(0) - 33] = 0x2194; // ↔
                enabled['B'.charCodeAt(0) - 33] = 0x25BD; // ▽
                enabled['C'.charCodeAt(0) - 33] = 0x2192; // →
                enabled['D'.charCodeAt(0) - 33] = 0x2661; // ♡
                enabled['G'.charCodeAt(0) - 33] = 0x25CE; // ◎
                enabled['H'.charCodeAt(0) - 33] = 0x203B; // ※
                enabled['O'.charCodeAt(0) - 33] = 0x2026; // …
                enabled['P'.charCodeAt(0) - 33] = 0x3B; // ;
                enabled['R'.charCodeAt(0) - 33] = 0x25A1; // □
                enabled['S'.charCodeAt(0) - 33] = 0x2191; // ↑
                enabled['T'.charCodeAt(0) - 33] = 0xB7; // ·
                enabled['U'.charCodeAt(0) - 33] = 0x25CB; // ○
                enabled['V'.charCodeAt(0) - 33] = 0x25B3; // △
                enabled['X'.charCodeAt(0) - 33] = 0x2193; // ↓
                enabled['Y'.charCodeAt(0) - 33] = 0xD7; // ×
                enabled['Z'.charCodeAt(0) - 33] = 0x2190; // ←
                variants['2-Dujule'] = { info, disabled: info.layout, enabled };
            }
        }
    }

    /**
     * 현재 기능 상태에 맞는 배열을 OHI의 자판 정보에 이어 줍니다.
     *
     * info.layout 자체가 켜짐 또는 꺼짐 배열을 가리키게 합니다.
     *
     * 이 함수는 배열 안의 값은 고치지 않습니다.
     * 자판을 바꾸거나 옵션 창을 다시 그릴 때 여러 번 실행되어도 미리 만들어 둔 배열을 다시 씁니다.
     */
    function syncLayout() {
        initializeLayouts();
        for (const type of ['2-KSX5002', '2-Dujule'] as SupportedLayout[]) {
            const entry = variants[type];
            if (!entry) continue;
            entry.info.layout = isEnabled() && supportedType() === type ? entry.enabled : entry.disabled;
        }
    }

    /**
     * 요즘 한글 조합 자모의 유니코드 범위와 OHI 내부 코드 변환 규칙입니다.
     * 127과 35는 유니코드 규칙이 아니라 OHI 본체의 코드표에서 쓰는 보정값입니다.
     * 코드표의 낱자 부호값과 ohiQ의 조합값 사이를 보정합니다.
     */
    const JAMO = {
        initial: {
            first: 0x1100,
            last: 0x1112,
            offset: 127
        },
        vowel: {
            first: 0x1161,
            last: 0x1175,
            offset: 35,
            combineMode: 1 as const
        },
        final: {
            first: 0x11A8,
            last: 0x11C2,
            offset: 0,
            combineMode: 2 as const
        }
    };
    type JamoKind = keyof typeof JAMO;
    type CombinableJamoKind = Exclude<JamoKind, 'initial'>;

    /** 요즘 한글 조합 자모의 유니코드 범위인지 확인합니다. */
    function isModern(kind: JamoKind, jamo: number | number[]): jamo is number {
        const { first, last } = JAMO[kind];
        // 정수인지 먼저 살피므로 뒤의 범위 비교에서는 숫자로 다룰 수 있습니다.
        return Number.isInteger(jamo) && first <= (jamo as number) && (jamo as number) <= last;
    }

    /** 유니코드 조합 자모를 OHI의 낱내자 조합값으로 바꿉니다. */
    function toOhi(kind: JamoKind, jamo: number) {
        const { offset } = JAMO[kind];
        if (!isModern(kind, jamo)) {
            throw new RangeError(`요즘 한글 ${kind} 자모가 아닙니다: ${jamo}`);
        }

        const code = convert_into_ohi_hangeul_phoneme(jamo);
        if (code === undefined) {
            throw new Error(`OHI ${kind} 코드표가 올바르지 않습니다.`);
        }
        return code - offset;
    }

    /** OHI의 낱내자 조합값을 유니코드 조합 자모로 바꿉니다. */
    function toUnicode(kind: JamoKind, code: number) {
        const stored = code + JAMO[kind].offset;
        const jamo = convert_into_unicode_hangeul_phoneme(stored);
        // 본체에서 바꾸지 못한 값은 그대로 돌려주므로 걸러 냅니다.
        return jamo !== stored && isModern(kind, jamo) ? jamo : null;
    }

    /**
     * 가운뎃소리·끝소리의 결합 여부를 현재 OHI 조합 규칙에서 조회합니다.
     * 자판별 사용자 정의 조합표도 OHI 본체의 규칙을 그대로 따릅니다.
     */
    function combineJamo(kind: CombinableJamoKind, first: number, second: number) {
        if (!isModern(kind, first) || !isModern(kind, second)) return null;
        const a = toOhi(kind, first);
        const delta = ohiDoubleJamo(JAMO[kind].combineMode, a, toOhi(kind, second));
        return delta > 0 ? toUnicode(kind, a + delta) : null;
    }

    /**
     * 겹받침을 이루는 두 종성을 현재 OHI 조합 규칙에서 찾습니다.
     * 자판별 조합표가 바뀔 수 있으므로 결과를 저장하지 않습니다.
     * 같은 자모 둘(ㄲ·ㅆ)은 기존처럼 나누지 않습니다.
     */
    function findFinalParts(finalJamo: number): [number, number] | null {
        if (!isModern('final', finalJamo)) return null;

        for (let first = JAMO.final.first; first <= JAMO.final.last; first++) {
            for (let second = JAMO.final.first; second <= JAMO.final.last; second++) {
                if (first === second) continue;
                if (combineJamo('final', first, second) === finalJamo) {
                    return [first, second];
                }
            }
        }
        return null;
    }

    // 대체 시프트로 바꿀 수 있는 자모를 유니코드로 나타냅니다.
    const shiftedInitials = new Map([
        [0x1100, 0x1101], // ㄱ → ㄲ
        [0x1103, 0x1104], // ㄷ → ㄸ
        [0x1107, 0x1108], // ㅂ → ㅃ
        [0x1109, 0x110A], // ㅅ → ㅆ (두겹이만)
        [0x110C, 0x110D]  // ㅈ → ㅉ
    ]);
    const shiftedVowels = new Map([
        [0x1162, 0x1164], // ㅐ → ㅒ
        [0x1166, 0x1168]  // ㅔ → ㅖ
    ]);
    const shiftedFinals = new Map([
        [0x11A8, 0x11A9], // ㄱ → ㄲ
        [0x11BA, 0x11BB]  // ㅅ → ㅆ (두겹이만)
    ]);
    const finalToShiftedInitial = new Map([
        [0x11AE, 0x1104], // ㄷ → ㄸ
        [0x11B8, 0x1108], // ㅂ → ㅃ
        [0x11BD, 0x110D]  // ㅈ → ㅉ
    ]);
    const initialToFinal = [
        0x11A8, 0x11A9, 0x11AB, 0x11AE, 0, 0x11AF, 0x11B7,
        0x11B8, 0, 0x11BA, 0x11BB, 0x11BC, 0x11BD, 0,
        0x11BE, 0x11BF, 0x11C0, 0x11C1, 0x11C2
    ];

    // 체크 상태는 자판마다 따로 기억합니다. 체크 상태가 참이더라도
    // 옛한글이나 순아래 입력 중에는 isEnabled()가 거짓을 돌려줄 수 있습니다.
    const extendedEnabled: { [layout: string]: boolean } = {
        '2-KSX5002': false,
        '2-Dujule': false
    };

    /** 현재 한글 자판이 두겹이 또는 두줄이 대상인지 확인합니다. 그 밖의 자판은 건드리지 않습니다. */
    function supportedType(): SupportedLayout | null {
        if (ohi_KE !== 'Ko') return null;
        if (Ko_type === '2-KSX5002' || Ko_type === '2-Dujule') return Ko_type;
        return null;
    }

    /** 기존 OHI의 옛한글·첫가끝 강제 입력·풀어쓰기에서는 이 확장을 쓰지 않습니다. */
    function optionAvailable() {
        return !is_old_hangeul_input() && !option.only_NFD_hangeul_encoding &&
               !is_phonemic_writing_input();
    }

    /**
     * 실제로 부가기능 확장을 쓸 수 있는지 판단합니다.
     * 체크박스 값만 보지 않고 현재 자판, 입력 방식, 홀소리 거듭 순아래를 쓰는지 여부도 살펴봅니다.
     */
    export function isEnabled() {
        const type = supportedType();
        return !!type && optionAvailable() && !!extendedEnabled[type] && !option.sunalae;
    }

    /**
     * 사용자가 부가기능 확장 체크박스를 바꿀 때 실행합니다.
     * 조합 중인 글자를 먼저 마무리하여 배열을 바꾸기 전후의 입력이 섞이지 않게 합니다.
     * 부가기능 확장을 켜면 기존 '홀소리 거듭 순아래 조합'은 끄고, 자판 배열과 화상 자판을 새로 그립니다.
     */
    export function setEnabled(enabled: boolean) {
        const type = supportedType();
        if (!type) return;
        complete_hangeul_syllable();
        extendedEnabled[type] = enabled;
        if (enabled) {
            option.sunalae = 0;
            const cb = document.querySelector<HTMLInputElement>('input[name="sunalae"]');
            if (cb) cb.checked = false;
        }
        syncLayout();
        show_options();
        show_keyboard_layout();
        show_keyboard_layout_info();
        inputText_focus();
    }

    /**
     * 기존 OHI의 '홀소리 거듭 순아래 조합'을 켤 때 호출됩니다.
     * 다른 자판에 남아 있는 부가기능 확장도 모두 꺼서 나중에 고른 순아래만 유지합니다.
     * 홀소리 거듭 순아래를 다시 꺼도 부가기능 확장이 저절로 켜지지는 않습니다.
     */
    export function onSunalaeToggle() {
        if (option.sunalae) {
            for (const type of ['2-KSX5002', '2-Dujule'] as SupportedLayout[]) {
                extendedEnabled[type] = false;
            }
            complete_hangeul_syllable();
            syncLayout();
        }
    }

    /**
     * OHI 설정 자리에 겹받침 확장 체크박스를 표시합니다.
     *
     * show_options()가 여러 번 호출되므로 체크박스는 처음에만 만들고,
     * 이후에는 현재 자판에 맞춰 보일지 여부·체크 표시·풀이 글을 새로 그립니다.
     * 여기서 syncLayout()도 호출하므로 자판을 바꾼 뒤 옵션을 다시 그릴 때
     * 실제 글쇠 배열도 현재 상태와 일치하게 됩니다.
     */
    export function renderOptions(opts: HTMLElement) {
        syncLayout();
        const type = supportedType();
        const id = 'option_ohi_dugyeob_extension';
        let wrap = document.getElementById(id);
        if (!wrap) {
            // OHI의 add_option()과 같이 미리 정한 HTML 글줄로 옵션을 만듭니다.
            // 입력받은 값을 HTML에 끼워 넣지 않으며, 체크 상태가 바뀌었을 때 실행할 함수는 처음 한 번만 연결합니다.
            opts.insertAdjacentHTML('beforeend', `
                <div class="option" id="option_ohi_dugyeob_extension">
                    <input name="ohi_dugyeob_extension" class="checkbox" type="checkbox" id="ohi_dugyeob_checkbox">
                    <label id="ohi_dugyeob_label"></label>
                </div>
            `);
            wrap = document.getElementById(id);
            const input = document.getElementById('ohi_dugyeob_checkbox') as HTMLInputElement;
            input.addEventListener('change', () => setEnabled(input.checked));
        }
        if(!wrap) return;
        wrap.style.display = type && optionAvailable() ? 'block' : 'none';

        const cb = document.getElementById('ohi_dugyeob_checkbox') as HTMLInputElement;
        const label = document.getElementById('ohi_dugyeob_label') as HTMLLabelElement;

        cb.checked = !!type && !!extendedEnabled[type];

        // 자판별 번역 이름과 소개 주소를 함께 관리합니다.
        const info = type === '2-Dujule' ? {
            label: 'dujul',
            tip: 'dujulTip',
            fallbackLabel: '부가기능 순아래',
            fallbackTip: '두줄이 자판으로 빗금 글쇠를 다음에 눌러 겹닿소리(된소리)를 넣고 홀소리에 갈마들이 기능 넣기',
            url: 'https://blog.naver.com/eekdland/224288483666'
        } as const : {
            label: 'dugyeob',
            tip: 'dugyeobTip',
            fallbackLabel: '두겹이 순아래',
            fallbackTip: '두겹이 자판으로 쌍반점 글쇠를 다음에 눌러 겹닿소리(된소리) 넣기',
            url: 'https://blog.naver.com/eekdland/224142632310'
        } as const;
        const i18n = typeof ohi_i18n != 'undefined' ? ohi_i18n : null;
        if(i18n) i18n.setTitle(label, info.tip);
        else label.title = info.fallbackTip;
        label.innerHTML = (i18n ? i18n.translate('html', info.label) : info.fallbackLabel) +
            ' <a href="' + info.url + '" target="_blank" rel="noopener noreferrer">ⓘ</a>';
        renderPartialOptions(opts);
    }

   /**
    * OHI 본체의 두벌식 조합 함수에서 부르는 확장 진입점입니다.
    * - true: 확장에서 입력을 마쳤으므로 본체의 일반 두벌식 처리를 건너뜁니다.
    * - false: 확장에서 처리하지 않았으므로 본체가 평소대로 글쇠를 처리합니다.
    */
    export function tryExtendedInput(f: HTMLInputTarget, e: OHIInputEvent, key: number) {
        return tryAlternateShift(f, e, key) || tryDoubleFinal(f, e, key);
    }

    /**
     * 대체 시프트: 두겹이는 ;, 두줄이는 / 글쇠로 바로 앞 낱자를 바꿉니다.
     * 다음 글쇠에 쓰이는 Shift 잠금이 아니라 현재 ohiQ의 낱자를 바꿉니다.
     * 확장 상태 외에는 끼어들지 않으며, 변환할 낱자가 없으면 원래 부호로 입력합니다.
     *
     * 된소리 첫소리: ㄱ/ㄷ/ㅂ/ㅈ(+두겹이 ㅅ) → ㄲ/ㄸ/ㅃ/ㅉ(+ㅆ)
     * 홀소리: ㅐ/ㅔ → ㅒ/ㅖ
     * 끝소리: ㄱ/ㅅ → ㄲ/ㅆ (ㅅ은 두겹이에서만 가능)
     * ㄷ/ㅂ/ㅈ은 된소리 끝소리가 없으므로 기존 음절을 마무리하고
     * 새 된소리 첫소리로 시작합니다.
     *
     * 숫자는 OHI 내부 낱자 코드이며 자판 종류에 따른 글쇠 배치는 살펴보지 않습니다.
     */
    function tryAlternateShift(f: HTMLInputTarget, e: OHIInputEvent, key: number) {
        if (!isEnabled() || NFD_stack.phoneme.length || (e && e.shiftKey)) return false;
        const type = supportedType();
        if (key !== (type === '2-KSX5002' ? 59 : 47)) return false;

        // 첫소리·가운뎃소리·끝소리가 함께 있을 때에는 마지막 끝소리부터 판정합니다.
        // 겹받침과 이미 바뀐 된소리 받침에는 다시 적용하지 않습니다.
        if (ohiQ[6] && !ohiQ[7] && !ohiQ[8]) {
            const final = toUnicode('final', ohiQ[6]);
            const shiftedFinal = final === null ? null : shiftedFinals.get(final);
            if (shiftedFinal && (final !== 0x11BA || type === '2-KSX5002')) {
                // ㄲ·ㅆ 받침은 다음 홀소리를 누를 때 첫소리로 온전히 이동해야 하므로
                // OHI 내부 코드 하나로 보존합니다.
                ohiQ[6] = toOhi('final', shiftedFinal);
                ohiInsert(f, 0, ohiQ);
                return true;
            }
            const shiftedInitial = final === null ? null : finalToShiftedInitial.get(final);
            if (shiftedInitial) {
                // ㄸ/ㅃ/ㅉ은 종성이 될 수 없으므로 새 초성으로 시작합니다.
                ohiQ[6] = 0;
                ohiInsert(f, 0, ohiQ);
                complete_hangeul_syllable(f);
                ohiQ = [toOhi('initial', shiftedInitial), 0, 0, 0, 0, 0, 0, 0, 0];
                ohiInsert(f, 0, ohiQ);
                return true;
            }
            return false;
        }
        if (ohiQ[6]) return false;

        // 홀로 친 홀소리와 첫소리+홀소리를 같은 방법으로 다룹니다.
        if (ohiQ[3] && !ohiQ[4] && !ohiQ[5]) {
            const vowel = toUnicode('vowel', ohiQ[3]);
            const shiftedVowel = vowel === null ? null : shiftedVowels.get(vowel);
            if (shiftedVowel && vowel !== null) {
                // OHI의 추가 조합 자리는 완성된 자모가 아니라 첫 자모와의 차이값입니다.
                ohiQ[4] = toOhi('vowel', shiftedVowel) - toOhi('vowel', vowel);
                ohiInsert(f, 0, ohiQ);
                return true;
            }
        }

        if (ohiQ[0] && !ohiQ[1] && !ohiQ[2] && !ohiQ[3]) {
            const initial = toUnicode('initial', ohiQ[0]);
            const shiftedInitial = initial === null ? null : shiftedInitials.get(initial);
            if (shiftedInitial && initial !== null && (initial !== 0x1109 || type === '2-KSX5002')) {
                ohiQ[1] = toOhi('initial', shiftedInitial) - toOhi('initial', initial);
                ohiInsert(f, 0, ohiQ);
                return true;
            }
        }
        return false;
    }

    // 대체 시프트 글쇠를 두겹이와 두줄이 순아래에서 화상 자판에 나타냅니다.
    export function renderAlternateShiftKey() {
        if (!isEnabled() || ohi_KE !== 'Ko') return;

        const id = supportedType() === '2-Dujule' ? 'dh51' : 'dh38';
        const key = document.getElementById(id);

        if (key) key.innerHTML = '<span style="background:black;color:#fff;font-size:1em;">⇧</span>';
    }

    /**
     * 겹받침 갈마들이가 필요한 입력만 먼저 다룹니다.
     *
     * ohiHangeul2()에서 tryExtendedInput()을 거쳐 이 함수를 먼저 부릅니다.
     *
     * 아랫글쇠가 홀소리이고 윗글쇠가 끝소리인 자리만 해당합니다.
     * 첫소리·가운뎃소리가 있고 끝소리가 비어 있으면 아랫글쇠도 끝소리로 갈마들 수 있습니다.
     * 다만 기존 홀소리와 어울려 겹홀소리를 만들 수 있으면 홀소리를 먼저 씁니다.
     * 시프트를 누른 윗글쇠는 받침을 바로 고른 것으로 처리합니다.
     */
    export function tryDoubleFinal(f: HTMLInputTarget, _e: OHIInputEvent, key: number): boolean {
        // 확장이 꺼졌거나 첫가끝 자모를 따로 쌓는 중이면 기존 OHI에 맡깁니다.
        if (!isEnabled() || NFD_stack.phoneme.length) return false;
        if (!((65 <= key && key <= 90) || (97 <= key && key <= 122))) return false;

        const type = supportedType();
        if (!type) return false;
        // 눌린 영문 글쇠의 대·소문자 짝을 구한 뒤 지금 배열에서 값을 읽습니다.
        // 겹받침 글쇠 짝표를 만들지 않기 위한 부분입니다.
        const lowerKey = key >= 97 ? key : key + 32;
        const upperKey = lowerKey - 32;
        const layout = find_current_layout();
        const lower = layout[lowerKey - 33];
        const upper = layout[upperKey - 33];
        if (!isModern('vowel', lower) || !isModern('final', upper)) return false;

        // ohiQ는 OHI가 조합 중인 음절을 기억하는 배열로서(0번: 첫소리, 3~5번: 가운뎃소리, 6~8번: 끝소리),
        // 첫소리·가운뎃소리가 있고 끝소리가 비어 있는 조건이어야 새 받침을 넣을 수 있습니다.
        const hasEmptyFinal = ohiQ[0] > 0 && ohiQ[3] > 0 && !(ohiQ[6] || ohiQ[7] || ohiQ[8]);
        if (!hasEmptyFinal) {
            // 홀로 입력한 윗글쇠 받침은 음절에 붙일 수 없으므로 호환 낱자로 넣습니다.
            if (key !== upperKey) return false;
            complete_hangeul_syllable(f);
            ohiInsert(f, 0, compatibility_ggeut[upper - JAMO.final.first]);
            return true;
        }

        // 시프트를 누르지 않았고 가운뎃소리가 아직 덧붙여지지 않은 상태라면,
        // 먼저 홀소리끼리 어울릴 수 있는지 살펴봅니다. 가능하면 OHI 기본 처리에 맡깁니다.
        if (key === lowerKey && !ohiQ[4] && !ohiQ[5]) {
            const currentVowel = toUnicode('vowel', ohiQ[3]);
            // 겹홀소리를 만들 수 있으면 OHI의 기존 홀소리 조합을 먼저 적용합니다.
            if (currentVowel !== null && combineJamo('vowel', currentVowel, lower) !== null) return false;
        }

        // 윗글쇠의 유니코드 받침을 OHI 내부 코드로 바꿉니다.
        // 겹받침은 내부 조합 상태에 이루는 닿소리 둘을 남겨 두어야
        // 지우기나 뒤따르는 홀소리 입력을 OHI가 처리할 수 있습니다.
        const parts = findFinalParts(upper);

        ohiQ[6] = parts ? toOhi('final', parts[0]) : toOhi('final', upper);
        ohiQ[7] = parts ? toOhi('final', upper) - toOhi('final', parts[0]) : 0;

        ohiInsert(f, 0, ohiQ);
        // OHI가 다음 글쇠를 처리할 때 앞선 조합 상태를 살펴볼 수 있도록 남겨 둡니다.
        prev_ohiQ = ohiQ.slice();
        prev_ohiRQ = ohiRQ.slice();
        // OHI는 글자를 조합한 뒤 둘째 받침의 실제 코드를 남겨 다음 홀소리의 첫소리로 씁니다.
        if (parts) ohiQ[7] = toOhi('final', parts[1]);
        return true;
    }

    // 두벌식 자판 부분 모아치기는 순아래 확장과 따로 켜거나 끌 수 있습니다.
    // 세모이를 비롯한 세벌식 모아치기 자판은 여기서 처리하지 않습니다.
    const partialTypes = ['2-KSX5002', '2-KPS9256', '2-Dujule', '2-Gaon26KM'];
    let partialEnabled = false;
    // 본체의 모아치기 상태를 함께 쓰되 나눠치기로 모은 글쇠인지는 따로 기억합니다.
    let partialPending = false;
    let repeatingPartialKey: string | null = null;

    // 영문을 치는 중에도 고른 한글 자판의 입력 설정을 공유할 수 있게 합니다.
    export function getShareOptions() {
        return {
            extended: !!extendedEnabled[Ko_type as SupportedLayout],
            partial: partialEnabled && partialTypes.indexOf(Ko_type) >= 0
        };
    }

    /** 요즘 한글 두벌식 자판에서만 이 나눠치기 기능을 쓸 수 있습니다. */
    export function isPartialEnabled() {
        return partialEnabled && ohi_KE === 'Ko' && partialTypes.indexOf(Ko_type) >= 0 &&
               optionAvailable() && !option.turn_off_OHI;
    }

    /** 두벌식 일반 입력과 부분 모아치기를 전환합니다. */
    export function setPartialEnabled(enabled: boolean) {
        flushPartialChord();
        partialEnabled = enabled;
        show_options();
        show_keyboard_layout_info();
        inputText_focus();
    }

    /** 순서 정정 기능을 기존 OHI의 중간 옵션 자리에 나타냅니다. */
    function renderPartialOptions(opts: HTMLElement) {
        const id = 'option_ohi_partial_moachigi';
        let wrap = document.getElementById(id);
        if (!wrap) {
            opts.insertAdjacentHTML('beforeend', `
                <div class="option" id="option_ohi_partial_moachigi">
                    <input name="ohi_partial_moachigi" class="checkbox" type="checkbox" id="ohi_partial_checkbox">
                    <label data-ohi-title="partialTip" title="${typeof ohi_i18n != 'undefined' ? ohi_i18n.translate('attr','partialTip') : '첫소리와 가운뎃소리를 함께 누르거나 겹받침을 한꺼번에 눌러 넣을 수 있는 모아치기'}">${typeof ohi_i18n != 'undefined' ? ohi_i18n.translate('html','partial') : '초중성 모아치기'} <a href="https://blog.naver.com/eekdland/224208062611" target="_blank" rel="noopener noreferrer">ⓘ</a></label>
                </div>
            `);
            wrap = document.getElementById(id);
            const checkbox = document.getElementById('ohi_partial_checkbox') as HTMLInputElement;
            checkbox.addEventListener('change', () => setPartialEnabled(checkbox.checked));
        }
        if(!wrap) return;
        wrap.style.display = ohi_KE === 'Ko' && partialTypes.indexOf(Ko_type) >= 0 && optionAvailable() ? 'block' : 'none';
        (document.getElementById('ohi_partial_checkbox') as HTMLInputElement).checked = partialEnabled;
    }

    /** 글쇠에 들어간 요즘 한글 조합 자모를 유니코드 범위로 판별합니다. */
    function partialKind(key: number): 'C' | 'V' | 'F' | null {
        const jamo = find_current_layout()[key - 33];
        if (isModern('initial', jamo)) return 'C';
        if (isModern('vowel', jamo)) return 'V';
        if (isModern('final', jamo)) return 'F';
        return null;
    }

    /** 두 홀소리가 결합하는 순서가 맞는지 살펴봅니다. */
    function canCombineVowels(first: number, second: number) {
        const layout = find_current_layout();
        const a = layout[first - 33];
        const b = layout[second - 33];
        if (!isModern('vowel', a) || !isModern('vowel', b)) return false;

        // 거듭 순아래·국규·가온한글26KM에서는 ㅑ·ㅕ 다음의 ㅣ도 겹홀소리로 묶습니다.
        // OHI 본체가 따로 처리하는 조합이므로 일반 겹홀소리 조합표보다 먼저 살펴봅니다.
        if ((option.sunalae || Ko_type === '2-KPS9256' || Ko_type === '2-Gaon26KM' || Ko_type.startsWith('2-sun')) &&
            (a === 0x1163 || a === 0x1167) && b === 0x1175) return true;

        return combineJamo('vowel', a, b) !== null;
    }

    /** 두 닿소리가 순서를 고쳤을 때 겹받침을 이루는지 살펴봅니다. */
    function canCombineFinals(first: number, second: number) {
        const layout = find_current_layout();
        const a = layout[first - 33];
        const b = layout[second - 33];
        if (!isModern('initial', a) || !isModern('initial', b)) return false;

        const firstFinal = initialToFinal[a - JAMO.initial.first];
        const secondFinal = initialToFinal[b - JAMO.initial.first];
        return combineJamo('final', firstFinal, secondFinal) !== null;
    }

    /** 겹쳐 누른 글쇠의 조합 순서를 정정합니다. 조합은 기존 OHI가 다룹니다. */
    function reorderPartialKeys(keys: number[]) {
        if (keys.length < 2 || keys.length > 3) return keys.slice();
        const consonants = keys.filter(key => partialKind(key) === 'C');
        const vowels = keys.filter(key => partialKind(key) === 'V');

        // 홀소리가 있으면 CV 또는 CVV로 정리합니다.
        // 홀소리만 두 개 있는 부분 모아치기도 겹홀소리의 순서로 바꿉니다.
        if (consonants.length === 1 && consonants.length + vowels.length === keys.length ||
            !consonants.length && vowels.length === keys.length) {
            const ordered = vowels.slice();
            if (ordered.length === 2 && !canCombineVowels(ordered[0], ordered[1]) &&
                canCombineVowels(ordered[1], ordered[0])) ordered.reverse();
            return consonants.concat(ordered);
        }

        // 홀소리가 전혀 없으면 두 닿소리가 순서를 바꿨을 때 겹받침이 될 수 있는지 살펴봅니다.
        if (keys.length === 2 && consonants.length === 2 &&
            !canCombineFinals(keys[0], keys[1]) && canCombineFinals(keys[1], keys[0])) {
            return keys.slice().reverse();
        }
        return keys.slice();
    }

    /** 글을 넣을 자리가 바뀌었으면 본체의 일반 글쇠 처리와 같이 조합 상태를 비웁니다. */
    function inputPartialKey(f: HTMLInputTarget, e: OHIKeyboardEvent, key: number) {
        if (f.selectionStart !== null && f.selectionEnd !== null && f.selectionEnd - f.selectionStart !== 1) {
            ohiInsert(f, 0, 0);
        }
        ohiHangeul2(f, e, key);
    }

    /** 부분 모아치기 입력을 실제 한글 조합 함수로 넘기고 눌림 상태를 비웁니다. */
    export function flushPartialChord(f?: HTMLInputTarget, e?: KeyboardEvent) {
        // 입력을 시작한 곳을 우선합니다. 옵션을 누르거나 다른 입력창으로 옮겨도 대상이 바뀌지 않습니다.
        repeatingPartialKey = null;
        // 세벌식 모아치기로 모은 글쇠는 나눠치기에서 비우지 않습니다.
        if (!partialPending) return;
        const target = moachigi_target || f || document.getElementById('inputText') as HTMLTextAreaElement;
        const keys = pressed_keys.slice();
        partialPending = false;
        clear_moachigi_keys();
        if (!target || !keys.length) return;

        for (const key of reorderPartialKeys(keys)) {
            // 글쇠의 순서만 정정하며 실제 낱자 조합은 OHI의 두벌식 함수에 맡깁니다.
            inputPartialKey(target, e ?? 0, key);
        }
    }

    /** 부분 모아치기 글쇠를 keydown에서 먼저 처리합니다. */
    export function tryKeydown(f: HTMLInputTarget, e: KeyboardEvent) {
        // 다른 입력기가 글자를 조합하고 있으면 끼어들지 않습니다.
        if (e.isComposing || e.keyCode === 229) return false;

        // 운영체제 단축키나 AltGraph 입력에 앞서 모아 둔 글쇠를 입력합니다.
        if (e.metaKey || e.getModifierState?.('AltGraph')) {
            if (partialPending) flushPartialChord();
            return false;
        }

        // 두벌식 부분 모아치기만 이곳에서 처리하고, 나머지는 OHI 본체에 맡깁니다.
        if (!isPartialEnabled()) return false;
        if (!e.ctrlKey && !e.altKey && !e.shiftKey && typeof e.key === 'string' && e.key.length === 1) {
            const code = e.key.charCodeAt(0);
            if (33 <= code && code <= 126) {
                const key = ohiKeyswap(e, code);
                if (handlePartialKeydown(f, e, key)) {
                    tableKey_press(key);
                    return true;
                }
            }
        }
        // 이어진 일반 입력보다 먼저 모아 둔 글쇠를 확정합니다.
        if (partialPending) flushPartialChord(f, e);
        return false;
    }

    /** 두벌식 부분 모아치기에서 눌린 글쇠를 모읍니다. */
    function handlePartialKeydown(f: HTMLInputTarget, e: KeyboardEvent, key: number) {
        if (!isPartialEnabled()) return false;
        if (partialPending && moachigi_target !== f) flushPartialChord();
        if (!partialKind(key)) {
            // 기호나 순아래 글쇠는 먼저 모아 둔 한글을 입력한 뒤 본래 경로에 맡깁니다.
            flushPartialChord();
            return false;
        }

        const physicalKey = ohi_physical_key(e);
        if (!physicalKey) {
            // 물리 글쇠를 알 수 없으면 모아 둔 입력을 마치고 본체에 맡깁니다.
            flushPartialChord();
            return false;
        }
        if (repeatingPartialKey === physicalKey) {
            inputPartialKey(f, e, key);
            return true;
        }
        if (e.repeat || moachigi_held_keys.has(physicalKey)) {
            // 글쇠를 길게 눌렀다면 앞서 모은 글쇠를 먼저 입력하고 반복 입력으로 전환합니다.
            flushPartialChord();
            repeatingPartialKey = physicalKey;
            inputPartialKey(f, e, key);
            return true;
        }

        repeatingPartialKey = null;
        register_moachigi_key(f, physicalKey, key);
        partialPending = true;
        return true;
    }

    /** 실제로 모아 둔 글쇠를 놓았을 때만 눌림 수를 줄입니다. */
    export function tryPartialKeyup(_f: HTMLInputTarget, e: KeyboardEvent) {
        if (!isPartialEnabled()) return false;
        const physicalKey = ohi_physical_key(e);
        if (physicalKey && repeatingPartialKey === physicalKey) {
            repeatingPartialKey = null;
            return true;
        }
        if (partialPending && release_moachigi_key(physicalKey)) {
            if (!pressing_keys) flushPartialChord(undefined, e);
        }
        else if (moachigi_unknown_keyup(e, physicalKey)) {
            flushPartialChord(undefined, e);
        }
        return true;
    }

}
