# Reading Corner narration

The 24 MP3 files are rendered narration of the English and Mexican Spanish stories in Nico Labs. The files contain only synthesized speech. The story text stays with the project. No recordings of children, voice enrollment, or playback requests to a speech service are involved.

Audio was synthesized offline with [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) using the [full-precision ONNX conversion](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). The model is published under [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0). [Voice profiles](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) used for the first and second narrators appear below.

- English uses af_heart with af_bella, and am_michael with am_puck.
- Spanish uses ef_dora, and em_alex with em_santa. Latin American Spanish phonemes were used for the Mexican Spanish text. The voices are general Spanish synthetic voices.

Pronunciation, sentence pacing and the gaps between sentences were prepared offline. Files are mono MP3, 24 kHz, 80 kbps. No model weights, voice profiles or synthesis software ship in the website.
