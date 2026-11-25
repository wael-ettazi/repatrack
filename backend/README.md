# RépaTrack — API Laravel

API REST de RépaTrack (Laravel 12, MySQL, Sanctum). L'installation et le lancement sont décrits dans le [README principal](../README.md), la conception de la base dans [`docs/conception`](../docs/conception/README.md).

## Commandes utiles (dans ce dossier)

| Commande | Rôle |
|---|---|
| `php artisan serve` | Lance l'API sur http://localhost:8000 |
| `php artisan migrate --seed` | Crée les tables et insère les données de démonstration |
| `php artisan migrate:fresh --seed` | Supprime toutes les tables, les recrée et remet les données |
| `php artisan route:list --path=api` | Liste des routes de l'API |
| `php artisan test` | Lance les tests automatisés (base SQLite en mémoire, MySQL n'est pas touché) |
| `php artisan db:show` / `php artisan db:table tickets` | Aperçu de la base / d'une table |

## Où trouver quoi

| Besoin | Fichier |
|---|---|
| Routes | `routes/api.php` |
| Workflow des statuts, stock, coût | `app/Models/Ticket.php` |
| Droits du technicien | `app/Policies/TicketPolicy.php`, `app/Providers/AppServiceProvider.php` (`Gate::before`) |
| Accès réservé à l'administrateur | `app/Http/Middleware/VerifierRole.php`, alias `role` dans `bootstrap/app.php` |
| Validation | `app/Http/Requests/*Request.php`, messages dans `lang/fr/validation.php` |
| Format JSON des réponses | `app/Http/Resources/*Resource.php` |
| Tables | `database/migrations/` |
| Données de démonstration | `database/seeders/` |
