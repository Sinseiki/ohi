var VirtualTypewriter;
(function (VirtualTypewriter) {
    // 가상 타자기 배열은 화상 배열표에만 쓰입니다.
    // 두벌식 표준 직결식 변형
    const K2_KSX5002_direct_layout = [
        0x0021,
        0x0022,
        0x0023,
        0x0024,
        0x0025,
        0x0026,
        0x0027,
        0x0028,
        0x0029,
        0x002A,
        0x002B,
        0x002C,
        0x002D,
        0x002E,
        0x002F,
        0x0030,
        0x0031,
        0x0032,
        0x0033,
        0x0034,
        0x0035,
        0x0036,
        0x0037,
        0x0038,
        0x0039,
        0x003A,
        0x003B,
        0x003C,
        0x003D,
        0x003E,
        0x003F,
        0x0040,
        0x1106,
        0x1172,
        0x110E,
        0x110B,
        0x1103,
        0x1105,
        0x1112,
        0x1169,
        0x1163,
        0x1165,
        0x1161,
        0x1175,
        0x1173,
        0x116E,
        0x1164,
        0x1168,
        0x1107,
        0x1100,
        0x1102,
        0x1109,
        0x1167,
        0x1111,
        0x110C,
        0x1110,
        0x116D,
        0x110F,
        0x005B,
        0x005C,
        0x005D,
        0x005E,
        0x005F,
        0x0060,
        0x1106,
        0x1172,
        0x110E,
        0x110B,
        0x1103,
        0x1105,
        0x1112,
        0x1169,
        0x1163,
        0x1165,
        0x1161,
        0x1175,
        0x1173,
        0x116E,
        0x1162,
        0x1166,
        0x1107,
        0x1100,
        0x1102,
        0x1109,
        0x1167,
        0x1111,
        0x110C,
        0x1110,
        0x116D,
        0x110F,
        0x007B,
        0x007C,
        0x007D,
        0x007E /* 0x7E asciitilde: tilde */
    ];
    // 신세벌식 P2 직결식 변형
    const K3_Sin3_P2_direct_layout = [
        0x0021,
        0x002F,
        0x0023,
        0x0024,
        0x0025,
        0x0026,
        0x1110,
        0x0028,
        0x0029,
        0x002A,
        0x002B,
        0x002C,
        0x002D,
        0x002E,
        0x110F,
        0x0030,
        0x0031,
        0x0032,
        0x0033,
        0x0034,
        0x0035,
        0x0036,
        0x0037,
        0x0038,
        0x0039,
        0x003A,
        0x1107,
        0x003C,
        0x003D,
        0x003E,
        0x1169,
        0x0040,
        0x1172,
        0x11BE,
        0x11A8,
        0x11C2,
        0x11B8,
        0x11C1,
        0x11AE,
        0x1102,
        0x1173,
        0x0027,
        0x0022,
        0x002E,
        0x003F,
        0x1109,
        0x116E,
        0x003B,
        0x1164,
        0x11C0,
        0x1168,
        0x11BF,
        0x1103,
        0x11BD,
        0x1163,
        0x116D,
        0x1105,
        0x119E,
        0x005B,
        0x20A9,
        0x005D,
        0x005E,
        0x005F,
        0x0060,
        0x11BC,
        0x116E,
        0x1166,
        0x1175,
        0x1162,
        0x1161,
        0x1173,
        0x1102,
        0x1106,
        0x110B,
        0x1100,
        0x110C,
        0x1112,
        0x1109,
        0x110E,
        0x1111,
        0x11BA,
        0x1165,
        0x11AB,
        0x1167,
        0x1103,
        0x1169,
        0x11AF,
        0x11BB,
        0x1105,
        0x11B7,
        0x007B,
        0x007C,
        0x007D,
        0x007E, /* 0x7E '~' */
    ];
    // 세모이 직결식
    const K3_Semoe_direct_layout = [
        0x0021,
        0x0022,
        0x0023,
        0x0024,
        0x0025,
        0x0026,
        0x0027,
        0x0028,
        0x0029,
        0x002A,
        0x002B,
        0x002C,
        0x002D,
        0x1169,
        0x002F,
        0x0030,
        0x0031,
        0x0032,
        0x0033,
        0x0034,
        0x0035,
        0x0036,
        0x0037,
        0x0038,
        0x0039,
        0x003A,
        0x11BB,
        0x003C,
        0x003D,
        0x003E,
        0x003F,
        0x0040,
        0x11C0,
        0x1172,
        0x1168,
        0x203B,
        0x11BD,
        0x119E,
        0x1163,
        0x00B7,
        0x1110,
        0x110B,
        0x110F,
        0x110E,
        0x1105,
        0x1109,
        0x1111,
        0x003B,
        0x11BE,
        0x116F,
        0x11C2,
        0x1164,
        0x3009,
        0x116D,
        0x11C1,
        0x11BF,
        0x3008,
        0x11AE,
        0x005B,
        0x005C,
        0x005D,
        0x005E,
        0x005F,
        0x0060,
        0x11BC,
        0x116E,
        0x1166,
        0x1175,
        0x11AF,
        0x1161,
        0x1173,
        0x1112,
        0x1103,
        0x110B,
        0x1100,
        0x110C,
        0x1105,
        0x1109,
        0x1107,
        0x002E,
        0x11BA,
        0x1165,
        0x11AB,
        0x1167,
        0x1102,
        0x1169,
        0x11B8,
        0x11A8,
        0x1106,
        0x11B7,
        0x007B,
        0x007C,
        0x007D,
        0x007E, /* 0x7E '~' */
    ];
    // 3-91은 기존 배열을 그대로 참조합니다.
    VirtualTypewriter.layouts = [
        { KE: 'Ko', type_name: '3v-KSX5002', full_name: '한국 표준 직결식 변형', layout: K2_KSX5002_direct_layout, virtual_typewriter_font: 'ksx5002', link: 'https://github.com/Sinseiki/ohi/tree/master/virtual-typewriter' },
        { KE: 'Ko', type_name: '3v-91', full_name: '3-91 (공병우 최종 자판)', layout: K3_91_layout, virtual_typewriter_font: '391', link: 'https://namu.wiki/w/%EC%84%B8%EB%B2%8C%EC%8B%9D/%EC%9E%90%ED%8C%90%20%EC%A2%85%EB%A5%98#3-91%20(%EA%B3%B5%EB%B3%91%EC%9A%B0%20%EC%B5%9C%EC%A2%85%20%EC%9E%90%ED%8C%90)%20(1991)' },
        { KE: 'Ko', type_name: '3v-Sin3-P2', full_name: '신세벌식 P2 직결식 변형', layout: K3_Sin3_P2_direct_layout, virtual_typewriter_font: 'sin3p2', link: 'https://github.com/Sinseiki/ohi/tree/master/virtual-typewriter' },
        { KE: 'Ko', type_name: '3v-Semoe', full_name: '세모이(세벌식 모아치기 e) 직결식', layout: K3_Semoe_direct_layout, virtual_typewriter_font: 'semoe', link: 'https://github.com/Sinseiki/Semo-e_keyboard/tree/main/%EC%84%B8%EB%AA%A8%EC%9D%B4%20%EC%A7%81%EA%B2%B0%EC%8B%9D%20%EC%9E%90%ED%8C%90' },
    ];
    const fonts = {};
    let active = ''; // 현재 쓰고 있는 직결식 글꼴의 식별자
    let committing = false; // 가상 타자기의 자판 변경을 본체에 반영하는 중인지 여부
    let request = 0; // 자판을 바꾸는 요청이 들어온 횟수. interceptChange()에서 글꼴을 불러오는 중에 다른 요청이 들어오면 이전 요청은 무시합니다.
    let previous; // 직결식 글꼴을 쓰기 전의 글상자 상태
    const familyName = (name) => 'DirectGothic_' + name;
    const getInputElement = () => document.getElementById('inputText');
    VirtualTypewriter.isEnabled = () => active !== '';
    async function registerFont(name) {
        const face = new FontFace(familyName(name), `url("./virtual-typewriter/directgothic-${name}.woff2") format("woff2")`);
        await face.load();
        document.fonts.add(face);
        return face;
    }
    async function loadFont(name) {
        const cached = fonts[name];
        if (cached)
            return cached;
        const loading = registerFont(name);
        fonts[name] = loading;
        try {
            return await loading;
        }
        catch (error) {
            delete fonts[name];
            throw error;
        }
    }
    // 글꼴을 불러오기 전에는 글이나 자판 상태를 바꾸지 않습니다.
    // 함수가 true를 반환하면 OHI 본체는 ohiChange()를 중단하고, false를 반환하면 ohiChange()를 계속 진행합니다.
    function interceptChange(lang, type) {
        if (committing)
            return false;
        const info = find_layout_info(lang, type);
        const next = info && 'virtual_typewriter_font' in info && typeof info.virtual_typewriter_font === 'string' ? info.virtual_typewriter_font : ''; // 다음 직결식 글꼴의 식별자
        const token = ++request;
        if (!active && !next)
            return false; // 활성화되지 않아 직결식 글꼴 식별자가 없는 상태에서 직결식 글꼴이 없는 배열로 바꾸는 경우는 무시합니다.
        if (active && active === next)
            return true; // 활성화된 직결식 글꼴 식별자가 다음 직결식 글꼴 식별자와 같으면 아무 일도 하지 않습니다.
        if (!info)
            return true;
        const apply = async () => {
            if (token === request && next) {
                try {
                    await loadFont(next);
                }
                catch {
                    if (token === request)
                        alert(typeof ohi_i18n != 'undefined' ? ohi_i18n.translate('text', 'typewriterFontError') : '직결식 글꼴을 불러오지 못했습니다. 가상 기계식 타자기를 열 수 없습니다.');
                    return;
                }
            }
            if (token !== request)
                return;
            // 글꼴을 기다리는 동안에도 앞 자판으로 글을 쓸 수 있으므로, 바꾸기 직전에 묻습니다.
            if (!confirmClear())
                return;
            committing = true;
            try {
                ohiChange(lang, type);
            }
            finally {
                committing = false;
            }
        };
        if (!getInputElement() && document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', apply, { once: true });
        }
        else
            apply();
        return true;
    }
    VirtualTypewriter.interceptChange = interceptChange;
    // 자판 정보가 바뀐 뒤, 배열표를 다시 그리기 전에 글상자를 마련합니다.
    function finishChange() {
        if (!committing)
            return;
        const next = current_layout_info.virtual_typewriter_font || '';
        const f = getInputElement();
        if (!f)
            return;
        // 가상 타자기에 처음 들어갈 때
        if (!active && next) {
            previous = {
                readOnly: f.readOnly,
                wrap: f.getAttribute('wrap'),
                fontFamily: f.style.fontFamily,
                onmousedown: f.onmousedown
            };
            f.readOnly = true;
            f.setAttribute('wrap', 'off');
            f.addEventListener('mousedown', mouseDown);
            f.addEventListener('scroll', keepLeft);
            f.addEventListener('select', keepEnd);
            f.addEventListener('focus', keepEnd);
            document.addEventListener('selectionchange', keepEnd);
            f.addEventListener('copy', blockCopy);
            f.addEventListener('cut', blockCopy);
            f.addEventListener('dragstart', prevent);
            f.addEventListener('drop', prevent);
            setSearchBlocked(true);
        }
        if (active && !next && current_layout_info.KE === 'En') {
            Ko_type = '2-KSX5002';
        }
        active = next;
        shift_click = shiftlock_click = 0;
        document.documentElement.classList.toggle('virtual-typewriter-active', !!active);
        // 직결식 글꼴을 바꿀 때
        if (active) {
            f.style.fontFamily = `"${familyName(active)}", "맑은 고딕", "Malgun Gothic", sans-serif`;
            keepEnd();
            // 가상 타자기에서 벗어날 때
        }
        else if (previous) {
            f.removeEventListener('mousedown', mouseDown);
            f.removeEventListener('scroll', keepLeft);
            f.removeEventListener('select', keepEnd);
            f.removeEventListener('focus', keepEnd);
            document.removeEventListener('selectionchange', keepEnd);
            f.removeEventListener('copy', blockCopy);
            f.removeEventListener('cut', blockCopy);
            f.removeEventListener('dragstart', prevent);
            f.removeEventListener('drop', prevent);
            f.readOnly = previous.readOnly;
            previous.wrap !== null ? f.setAttribute('wrap', previous.wrap) : f.removeAttribute('wrap');
            f.style.fontFamily = previous.fontFamily;
            f.onmousedown = previous.onmousedown;
            previous = undefined;
            setSearchBlocked(false);
        }
        clearInput(f);
    }
    VirtualTypewriter.finishChange = finishChange;
    // 가상 타자기를 쓰는 동안에는 찾기 글상자와 단추를 쓸 수 없게 합니다.
    function setSearchBlocked(blocked) {
        const search = document.getElementById('searchEngines');
        if (!search)
            return;
        for (const it of search.querySelectorAll('form'))
            it.inert = blocked;
        if (blocked) {
            search.addEventListener('click', blockSearch);
            search.addEventListener('submit', blockSearch);
        }
        else {
            search.removeEventListener('click', blockSearch);
            search.removeEventListener('submit', blockSearch);
        }
    }
    function blockSearch(e) {
        e.preventDefault();
        alert(typeof ohi_i18n != 'undefined' ? ohi_i18n.translate('text', 'typewriterSearchError') : '가상 기계식 타자기로는 검색하실 수 없습니다.');
    }
    function prevent(e) { e.preventDefault(); }
    function keepLeft() { const f = getInputElement(); if (f && f.scrollLeft)
        f.scrollLeft = 0; }
    function keepEnd() {
        const f = getInputElement();
        if (!f || !active)
            return;
        if (f.selectionStart !== f.value.length || f.selectionEnd !== f.value.length) {
            f.setSelectionRange(f.value.length, f.value.length);
        }
        keepLeft();
    }
    function mouseDown(e) {
        const f = getInputElement();
        if (!f)
            return;
        // 세로 두루마리 막대는 움직일 수 있게 둡니다.
        if (e.clientX >= f.getBoundingClientRect().left + f.clientLeft + f.clientWidth)
            return;
        e.preventDefault();
        f.focus({ preventScroll: true });
        keepEnd();
    }
    function confirmClear(f = getInputElement()) {
        return !f?.value || confirm(typeof ohi_i18n != 'undefined' ? ohi_i18n.translate('text', 'typewriterConfirmClear') : '지금까지 쓴 글이 지워집니다. 계속하시겠습니까?');
    }
    // 글을 모두 지우고 두루마리 막대와 가리키개를 처음 자리로 돌립니다.
    function clearInput(f, ask = false) {
        if (!f) {
            alert(typeof ohi_i18n != 'undefined' ? ohi_i18n.translate('text', 'typewriterClearError') : '지울 글상자를 찾을 수 없습니다.');
            return;
        }
        if (!ask || confirmClear(f)) {
            f.value = '';
            f.scrollTop = f.scrollLeft = 0;
        }
        f.focus();
        keepEnd();
    }
    VirtualTypewriter.clearInput = clearInput;
    function copyNotice() {
        alert(ohi_ui_translate('text', 'typewriterCopyError', '가상 기계식 타자기로 쓴 글은 베낄 수 없습니다. 화면을 캡처해 주세요.'));
    }
    function blockCopy(e) { e.preventDefault(); copyNotice(); }
    function tryCopy(el) {
        if (!active || el !== getInputElement())
            return false;
        copyNotice();
        return true;
    }
    VirtualTypewriter.tryCopy = tryCopy;
    function tryLanguageChange(type) {
        if (!active)
            return false;
        if (type !== 'Ko')
            ohiChange('En', 'QWERTY');
        return true;
    }
    VirtualTypewriter.tryLanguageChange = tryLanguageChange;
    // 글을 넣고 지우는 일은 언제나 문자열의 끝에서만 합니다.
    function putText(key) {
        const f = getInputElement();
        if (!f)
            return;
        if (key === 8)
            f.value = f.value.slice(0, -1);
        else if (key === 13)
            f.value += '\n';
        else if (key === 9 || (32 <= key && key <= 126))
            f.value += String.fromCharCode(key);
        else
            return;
        keepEnd();
        f.scrollTop = f.scrollHeight - f.clientHeight;
    }
    VirtualTypewriter.putText = putText;
    // 화상 배열표와 같은 차례로 물리 글쇠 이름을 둡니다.
    const codes = ['Backquote', ...Array.from('1234567890', it => 'Digit' + it), 'Minus', 'Equal', 'Backspace',
        'Tab', ...Array.from('QWERTYUIOP', it => 'Key' + it), 'BracketLeft', 'BracketRight', 'Backslash',
        'CapsLock', ...Array.from('ASDFGHJKL', it => 'Key' + it), 'Semicolon', 'Quote', 'Enter',
        'ShiftLeft', ...Array.from('ZXCVBNM', it => 'Key' + it), 'Comma', 'Period', 'Slash', 'ShiftRight'];
    function keyValue(e) {
        if (e.location === 3)
            return 0; // 오른쪽 숫자판은 쓰지 않습니다.
        const code = ohi_physical_key(e);
        if (code === 'Backspace')
            return 8;
        if (code === 'Tab')
            return 9;
        if (code === 'Enter')
            return 13;
        if (code === 'Space')
            return 32;
        const physical = (e.shiftKey ? ukey : dkey)[codes.indexOf(code)] ?? 0;
        // 가상 기계식 타자기이므로 기계식 타자기에서 쓸 수 없는 글쇠값은 무시합니다.
        if (33 <= physical && physical <= 126) {
            // 아제르티의 숫자와 기호는 물리적 자리에서 읽습니다.
            if (ohi_KBD_type === 'AZERTY' &&
                !(/^Key[A-Z]$/.test(code) && /^[a-z]$/i.test(e.key)))
                return physical;
            if (e.key.length === 1) {
                const key = e.key.charCodeAt(0);
                if (33 <= key && key <= 126) {
                    return ohiKeyswap(e, key);
                }
            }
            if (e.key !== 'Dead' && e.key !== 'Unidentified')
                return physical;
        }
        return 0;
    }
    function keydown(f, e) {
        // 찾기 글상자에는 가상 타자기의 글쇠값을 넣지 않습니다.
        if (f !== getInputElement())
            return;
        if (e.key === 'HangulMode' || e.key === 'Hangul' || e.code === 'Lang1' || e.keyCode === 21) {
            e.preventDefault();
            if (!e.repeat)
                tryLanguageChange();
            return;
        }
        if (e.ctrlKey || e.metaKey) {
            if (/^[cx]$/i.test(e.key)) {
                e.preventDefault();
                if (!e.repeat)
                    copyNotice();
            }
            else if (/^[avzy]$/i.test(e.key))
                e.preventDefault();
            return;
        }
        if (e.altKey || e.isComposing || e.keyCode === 229)
            return;
        e.preventDefault();
        let key = keyValue(e);
        if (key) {
            // 윗글 고정 상태에서는 아랫글과 윗글을 서로 바꿉니다.
            if ((shiftlock_click || e.getModifierState('CapsLock')) &&
                33 <= key && key <= 126)
                key = shift_table[key - 33];
            putText(key);
            reset_table_shift();
            tableKey_press(key);
        }
    }
    VirtualTypewriter.keydown = keydown;
})(VirtualTypewriter || (VirtualTypewriter = {}));
