const { BlobServiceClient } = require('@azure/storage-blob');

module.exports = async function (context, req) {
  const filename = req.query.filename;
  if (!filename) {
    context.res = { status: 400, body: { erreur: 'Paramètre filename requis.' } };
    return;
  }

  try {
    const service = BlobServiceClient.fromConnectionString(
      process.env.STORAGE_CONNECTION_STRING
    );
    const blob = service.getContainerClient(process.env.CONTAINER_NAME)
      .getBlobClient(filename);
    const result = await blob.deleteIfExists();

    context.res = result.succeeded
      ? { status: 204 }
      : { status: 404, body: { erreur: 'Fichier introuvable.' } };
  } catch (error) {
    context.log.error(error);
    context.res = { status: 500, body: { erreur: 'Suppression impossible.' } };
  }
};
