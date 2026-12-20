# Image Generation with Antigravity CLI

Antigravity can generate images from a prompt, optionally using an image in its working directory as the reference.

## Workflow

1. Copy the reference image, if any, into an empty working directory.
2. Run `agy` there with `--output-format json`, and name the reference by filename only.
3. Copy the result out of Antigravity's storage yourself.

```bash
mkdir -p /tmp/agy-gen && cp /path/to/character.png /tmp/agy-gen/

cd /tmp/agy-gen && agy --output-format json -p "Use your image generation tool with character.png as the reference image to create a full-body turnaround sheet of the same character: front, three-quarter, side and back views. Plain white background. Do not end your turn until the generation has finished."
```

## Where the image is saved

The generated file is **not** written to the working directory. It is saved as a JPEG under the run's conversation folder:

```
~/.gemini/antigravity-cli/brain/<conversation_id>/<name>_<timestamp>.jpg
```

`conversation_id` is in the JSON output. Copy the file from there:

```bash
cp ~/.gemini/antigravity-cli/brain/<conversation_id>/*.jpg /tmp/agy-gen/
```

A run that regenerates leaves several files in that folder; the highest timestamp is the latest attempt. Ignore `.tempmediaStorage/`.

## Behaviour to expect

- Without "do not end your turn until the generation has finished", a headless run can return while the image is still being generated, with a reply that says it "kicked off" the generation.
- Asking Antigravity to save or verify the file with a shell command fails in a headless run: the command needs a permission prompt, is denied, and the run prints `no output produced` with `denied_actions` in the JSON. The image is still generated and saved in the folder above, so no permission flag is needed.
- Output is about 1344x756 for a wide sheet and 1152x864 for a 4:3 one. State the layout in the prompt (views in one row, same scale, plain background, no text labels).
- Run independent sheets in parallel, each in its own working directory.
