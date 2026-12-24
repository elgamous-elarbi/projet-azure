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

    context.res = {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': 'attachment'
      },
      body: await blob.downloadToBuffer()
    };
  } catch (error) {
    if (error.statusCode === 404) {
      context.res = { status: 404, body: { erreur: 'Fichier introuvable.' } };
      return;
    }
    context.log.error(error);
    context.res = { status: 500, body: { erreur: 'Téléchargement impossible.' } };
  }
};
