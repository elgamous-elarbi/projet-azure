const { BlobServiceClient } = require('@azure/storage-blob');

module.exports = async function (context) {
  try {
    const service = BlobServiceClient.fromConnectionString(
      process.env.STORAGE_CONNECTION_STRING
    );
    const container = service.getContainerClient(process.env.CONTAINER_NAME);
    await container.createIfNotExists();

    const fichiers = [];
    for await (const blob of container.listBlobsFlat()) {
      fichiers.push(blob.name);
    }

    context.res = { status: 200, body: { fichiers, total: fichiers.length } };
  } catch (error) {
    context.log.error(error);
    context.res = {
      status: 500,
      body: { erreur: 'Impossible de lire les fichiers dans Azurite.' }
    };
  }
};
