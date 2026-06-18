export function getUniqueZipName(fileName: string, usedNames: Set<string>) {
  if (!usedNames.has(fileName)) {
    usedNames.add(fileName);
    return fileName;
  }

  const extensionIndex = fileName.lastIndexOf(".");
  const baseName =
    extensionIndex > 0 ? fileName.slice(0, extensionIndex) : fileName;
  const extension = extensionIndex > 0 ? fileName.slice(extensionIndex) : "";
  let counter = 2;
  let candidate = `${baseName}-${counter}${extension}`;

  while (usedNames.has(candidate)) {
    counter += 1;
    candidate = `${baseName}-${counter}${extension}`;
  }

  usedNames.add(candidate);
  return candidate;
}
