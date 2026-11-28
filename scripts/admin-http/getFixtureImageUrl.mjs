export const getFixtureImageUrl = (imageKey) =>
  imageKey?.startsWith("fixture-image-") ? `https://media.example.test/${imageKey}` : null
