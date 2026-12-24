const { BlobServiceClient } = require('@azure/storage-blob');

module.exports = async function (context, req) {
  const reply = (status, body) => {
    context.res = {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body
    };
  };

  const contentType = req.headers['content-type'] || '';
  if (!/^multipart\/form-data(?:;|$)/i.test(contentType)) {
    return reply(415, { erreur: 'Utilise un formulaire multipart/form-data.' });
  }

  const body = req.bufferBody ?? req.body;
  if (!Buffer.isBuffer(body)) {
    return reply(400, { erreur: 'Corps de la requête invalide.' });
  }
  if (body.length > 10 * 1024 * 1024) {
    return reply(413, { erreur: 'Requête trop volumineuse (maximum 10 Mio).' });
  }

  let form;
  try {
    form = await new Response(body, {
      headers: { 'Content-Type': contentType }
    }).formData();
  } catch {
    return reply(400, { erreur: 'Formulaire multipart invalide.' });
  }

  const file = form.get('file');
  if (!(file instanceof File) || !file.name || /[/\\]/.test(file.name)) {
    return reply(400, { erreur: 'Envoie un fichier valide dans le champ file.' });
  }

  try {
    const service = BlobServiceClient.fromConnectionString(
      process.env.STORAGE_CONNECTION_STRING
    );
    const container = service.getContainerClient(process.env.CONTAINER_NAME);
    await container.createIfNotExists();
    await container.getBlockBlobClient(file.name).uploadData(
      Buffer.from(await file.arrayBuffer())
    );
    reply(201, { fichier: file.name, taille: file.size });
  } catch (error) {
    context.log.error(error);
    reply(500, { erreur: 'Impossible de stocker le fichier dans Azurite.' });
  }
};
