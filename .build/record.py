"""Offline asset builder. Run node collect.cjs, then python record.py."""
import hashlib, json, sys
from pathlib import Path

sys.path.insert(0, 'speech-v2')
import numpy as np
import soundfile as sf
from piper_tts import PiperVoice, SynthesisConfig

# Voice model, pitch ratio, tempo ratio
roles = {
    'Тётя Паша': ('irina', .87, .92), 'Лера': ('irina', 1.065, 1.12),
    'Катя': ('irina', 1.18, 1.14),
    'Никита': ('denis', 1.035, 1.04), 'Рома': ('dmitri', 1.115, 1.16),
    'Вова': ('denis', .94, .94), 'Руслан': ('dmitri', .88, .97),
    'Даня': ('denis', 1.13, 1.12), 'Настя': ('irina', 1.115, 1.035),
    'Анзор': ('dmitri', 1.015, 1.08), 'Дудочка': ('denis', 1.23, 1.16),
    'Коля': ('denis', .865, 1.045), 'Пугина': ('irina', .935, 1.05),
    'Регистратор': ('irina', 1, .97), 'Мастер': ('denis', .98, 1.05),
    'Командир': ('dmitri', .94, 1.14),
}
pronunciation = {
    'Java':'Джава','CS':'ка эс','Skyrim':'Скайрим','♥':'','ПК':'пэ ка',
    '17 × 6':'семнадцать умножить на шесть','15% от 800':'пятнадцать процентов от восьмисот',
    '3x − 7 = 20':'три икс минус семь равно двадцати','√196':'корень из ста девяноста шести',
    'x³ при x = 2':'икс в кубе при икс равном двум','log₂ 128':'логарифм ста двадцати восьми по основанию два',
    '2 кг':'два килограмма','3 м/с²':'три метра в секунду в квадрате','Fe':'эф э',
    'pH':'пэ аш','25 °C':'двадцати пяти градусах Цельсия','1011':'один ноль один один',
}
lines = json.loads(Path('script.json').read_text(encoding='utf8'))
out = Path('app/voices')
out.mkdir(exist_ok=True)
bank = {}
for model in ['denis', 'dmitri', 'irina']:
    voice = PiperVoice.load(model + '.onnx')
    for who, text in lines:
        source, pitch, tempo = roles[who]
        if source != model:
            continue
        spoken = text
        for key, value in pronunciation.items():
            spoken = spoken.replace(key, value)
        name = hashlib.sha256(f'{who}:{roles[who]}:{spoken}'.encode()).hexdigest()[:16]
        path = out / (name + '.ogg')
        if not path.exists():
            config = SynthesisConfig(length_scale=pitch/tempo, noise_scale=.45, noise_w_scale=.32)
            samples = []
            for chunk in voice.synthesize(spoken, syn_config=config):
                samples.extend([chunk.audio_float_array, np.zeros(1500)])
            raw = np.concatenate(samples)
            data = np.interp(np.arange(0,len(raw),pitch),np.arange(len(raw)),raw)
            data = .85*np.tanh(data * min(4,.145/max(.001,np.sqrt(np.mean(data**2)))))
            sf.write(path, data, 22050, subtype='VORBIS')
        data, sr = sf.read(path)
        assert sr==22050 and len(data)>2500 and np.abs(data).max()>.1, name
        envelope = ''.join(str(min(9,int(57*np.sqrt(np.mean(data[i:i+1102]**2))))) for i in range(0,len(data),1102))
        bank[who+':'+text] = [name, envelope]
    del voice
    print(model, len(bank), flush=True)
assert len(bank)==len(set(map(tuple,lines)))
Path('bank.json').write_text(json.dumps(bank, ensure_ascii=False),encoding='utf8')
