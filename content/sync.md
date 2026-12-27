# Encrypted history sync

Sync is off by default. Each [server](../scripts/sync-server.cjs) holds one person’s history. Anyone with the endpoint, token and key can read the entire snapshot. [Back up each profile](../README.md#data-and-account-usage) before connecting devices.

## Run your own sync server

The server runs on Node.js and needs no additional packages.

1. Generate a random access token in a private terminal and save it in a password manager.

   ```sh
   node -p "require('node:crypto').randomBytes(32).toString('base64url')"
   ```

2. From the app repository in Bash or Zsh, run the first command below, paste the token and press Enter. Input stays hidden. Then run the next two commands.

   ```sh
   read -rs ARTEMIO_SYNC_TOKEN
   export ARTEMIO_SYNC_TOKEN
   npm run sync:server
   ```

   If you copied just the script, use `node sync-server.cjs`. For a persistent service, set the token in the service environment. The defaults are `127.0.0.1:8790` and `~/.artemio-sync/history.enc`. Override them with `ARTEMIO_SYNC_HOST`, `PORT` and `ARTEMIO_SYNC_FILE`. Run one process per file.

3. Test locally at `http://127.0.0.1:8790/sync`. For other devices, put an HTTPS reverse proxy with a valid certificate in front of the local server. A Caddy configuration for your own domain looks like this.

   ```caddyfile
   sync.example.org {
       reverse_proxy /sync 127.0.0.1:8790
   }
   ```

   Use the final URL without redirects, query parameters or fragments. Allow GET and PUT requests up to 64 MiB. Forward `Authorization`, `ETag`, `If-Match` and `If-None-Match` so clients can detect concurrent updates. Disable caching and keep tokens out of logs.

## Connect your devices

1. On the first computer, open **Settings → General settings → Encrypted sync → Set up sync**. Enter the endpoint and access token.
2. Click **Generate key**, then **Copy key**. Store the key separately from the token. Generate it only once. The server never needs the key and cannot recover it.
3. Choose any optional groups under **Also sync**. Confirm that you saved the key, click **Enable sync** and review the endpoint. Wait for the first successful sync.
4. On each additional computer, enter the same URL, token and 43-character key. An incorrect key stops the exchange before it writes any data.

Add a note and click **Sync now** on the first device, then on the second. If the receiving device already has that chat open, switch to another chat and sync again.

## Optional data

All four options start off. Select groups separately on each device. To change the selection, disconnect and reconnect with the same key. Update all clients before enabling optional groups.

- **Sent images, document text and canvas images.** Enable this option on both devices to sync images from messages and canvases, including images you saved earlier. Without it, only the annotations on a canvas sync. The other device can display the text of documents you send after enabling the option. Original document files and paths stay local.
- **Appearance and language** includes themes, opacity, text size, languages and question filters. Provider accounts, permissions and shortcuts stay local.
- **Materials** includes profiles, dictionaries, context and stored knowledge base text. Linked folders, Obsidian vaults, automatic memory and indexes stay local. Review incoming materials before applying them because they can enter model requests.
- **Workspaces** includes named layouts. Choose **Apply** to restore a layout.

If both devices change the same group, choose the local or server version. The choice replaces the entire group. Group selections control what each client sends and applies. They do not restrict access to the encrypted snapshot.

## How sync handles your data

- Chats, answer versions, transcripts, replies to transcript entries, agendas and notes sync when idle, roughly once a minute or on request. Recording, an active answer or an incognito session pauses sync. The full snapshot must fit within 64 MiB.
- Incognito chats, drafts, unsent files, audio recordings, teleprompter scripts, project permissions, credentials, MCP servers and background tasks stay local.
- Concurrent chat edits keep both versions. An edit takes precedence over a simultaneous deletion. Other deletions reach all connected devices. A copy marked **Only on this device** preserves local changes that would otherwise be lost.
- Disconnecting keeps local chats and the server snapshot. If you lose a device, change the server token and reconnect the others. This leaves the encryption key and downloaded copies unchanged.

The [client](../src/main/sync/vault.cjs) encrypts the snapshot on the device. The server sees the access token, encrypted content, request sizes and timing. The local SQLite database remains unencrypted. Artёmio uses OS secure storage for connection credentials when available and otherwise keeps them in memory until you quit.

Keep separate backups. The server stores only the latest snapshot. If you lose the key but still have local history, connect that history to an empty store with a new key.
