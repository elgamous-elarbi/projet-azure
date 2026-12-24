const { BlobServiceClient, BlobSASPermissions } = require('@azure/storage-blob');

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

    if (!(await blob.exists())) {
      context.res = { status: 404, body: { erreur: 'Fichier introuvable.' } };
      return;
    }

    const expiresOn = new Date(Date.now() + 10 * 60 * 1000);
    const url = new URL(await blob.generateSasUrl({
      permissions: BlobSASPermissions.parse('r'),
      expiresOn
    }));

    if (process.env.PUBLIC_BLOB_ORIGIN) {
      const publicOrigin = new URL(process.env.PUBLIC_BLOB_ORIGIN);
      url.protocol = publicOrigin.protocol;
      url.host = publicOrigin.host;
    }

    context.res = {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: { url: url.toString(), expiration: expiresOn.toISOString() }
    };
  } catch (error) {
    context.log.error(error);
    context.res = { status: 500, body: { erreur: 'Génération du lien SAS impossible.' } };
  }
};
