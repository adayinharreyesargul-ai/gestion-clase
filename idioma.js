'use strict';
// Idioma: traduce la interfaz al español, inglés, alemán o francés.
// Funciona sobre lo que se ve en pantalla (textos, títulos, placeholders) y NO toca los datos de la clase
// (nombres, materias, avisos...). Las respuestas del asistente de chat siguen las reglas del propio asistente.
const Idioma = (() => {
  const LISTA = [['es', 'Español'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français']];
  const NOMBRE_IA = { es: 'español', en: 'inglés', de: 'alemán', fr: 'francés' };
  const VOZ = { es: 'es-ES', en: 'en-GB', de: 'de-DE', fr: 'fr-FR' };
  const IDX = { en: 1, de: 2, fr: 3 };
  const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  let cod = 'es';

  // [español, inglés, alemán, francés]
  const DICC = [
    // --- estructura general (index.html)
    ['Gestión de clase', 'Class management', 'Klassenverwaltung', 'Gestion de classe'],
    ['Abrir o cerrar el menú', 'Open or close the menu', 'Menü öffnen oder schließen', 'Ouvrir ou fermer le menu'],
    ['Menú', 'Menu', 'Menü', 'Menu'],
    ['Buscar (Ctrl K)', 'Search (Ctrl K)', 'Suchen (Strg K)', 'Rechercher (Ctrl K)'],
    ['Buscar', 'Search', 'Suchen', 'Rechercher'],
    ['Ctrl K', 'Ctrl K', 'Strg K', 'Ctrl K'],
    ['Secciones', 'Sections', 'Bereiche', 'Sections'],
    ['Abrir el asistente', 'Open the assistant', 'Assistenten öffnen', "Ouvrir l’assistant"],
    ['Asistente', 'Assistant', 'Assistent', 'Assistant'],
    ['Modo ligero para ordenadores lentos', 'Light mode for slow computers', 'Leichtmodus für langsame Computer', 'Mode léger pour ordinateurs lents'],
    ['Modo ligero (para ordenadores lentos)', 'Light mode (for slow computers)', 'Leichtmodus (für langsame Computer)', 'Mode léger (pour ordinateurs lents)'],
    ['Pantalla completa', 'Full screen', 'Vollbild', 'Plein écran'],
    ['Pantalla completa (F11)', 'Full screen (F11)', 'Vollbild (F11)', 'Plein écran (F11)'],
    ['Sonidos', 'Sounds', 'Töne', 'Sons'],
    ['Puntero (tecla P)', 'Pointer (P key)', 'Zeiger (Taste P)', 'Pointeur (touche P)'],
    ['Cambiar entre tema claro y oscuro', 'Switch between light and dark theme', 'Zwischen hellem und dunklem Design wechseln', 'Basculer entre thème clair et sombre'],
    ['Tema claro / oscuro', 'Light / dark theme', 'Helles / dunkles Design', 'Thème clair / sombre'],
    ['Modificar datos', 'Edit data', 'Daten bearbeiten', 'Modifier les données'],
    ['Editar', 'Edit', 'Bearbeiten', 'Modifier'],
    ['Herramientas y más', 'Tools and more', 'Werkzeuge und mehr', 'Outils et plus'],
    ['Idioma', 'Language', 'Sprache', 'Langue'],
    ['Estética de la app', 'App appearance', 'Aussehen der App', "Apparence de l’app"],
    ['Voz', 'Voice', 'Stimme', 'Voix'],
    ['sistema', 'system', 'System', 'système'],
    ['Nuevo chat', 'New chat', 'Neuer Chat', 'Nouveau chat'],
    ['Cerrar el asistente', 'Close the assistant', 'Assistenten schließen', "Fermer l’assistant"],
    ['Pregúntame sobre la clase', 'Ask me about the class', 'Frag mich zur Klasse', 'Posez-moi des questions sur la classe'],
    ['Asientos, horarios, profesorado, grupos y tu proyecto.', 'Seats, timetables, teachers, groups and your project.', 'Sitzplätze, Stundenpläne, Lehrkräfte, Gruppen und dein Projekt.', 'Places, emplois du temps, enseignants, groupes et votre projet.'],
    ['Pregunta lo que quieras', 'Ask anything', 'Frag, was du willst', 'Posez votre question'],
    ['Escribe tu pregunta', 'Type your question', 'Schreibe deine Frage', 'Écrivez votre question'],
    ['Enviar', 'Send', 'Senden', 'Envoyer'],
    ['¿Qué tengo mañana?', 'What do I have tomorrow?', 'Was habe ich morgen?', "Qu’est-ce que j’ai demain ?"],
    ['¿Cuándo toca el proyecto?', 'When is the project?', 'Wann ist das Projekt?', 'Quand a lieu le projet ?'],
    ['¿Quién está en la mesa A1?', 'Who is at table A1?', 'Wer sitzt an Tisch A1?', "Qui est à la table A1 ?"],
    ['Leer en voz alta', 'Read aloud', 'Vorlesen', 'Lire à voix haute'],
    ['Pensando…', 'Thinking…', 'Denke nach…', 'Réflexion…'],
    // --- secciones
    ['Hoy', 'Today', 'Heute', "Aujourd’hui"],
    ['Asientos Alumnado', 'Student seats', 'Sitzplätze der Schüler', 'Places des élèves'],
    ['Horarios Clase', 'Class timetable', 'Stundenplan', 'Emploi du temps'],
    ['Profesorado y Materia', 'Teachers and subject', 'Lehrkräfte und Fach', 'Enseignants et matière'],
    ['Proyecto (Personalizar)', 'Project (Customize)', 'Projekt (Anpassen)', 'Projet (Personnaliser)'],
    ['Grupos', 'Groups', 'Gruppen', 'Groupes'],
    ['Encargados', 'Class duties', 'Klassendienste', 'Responsables'],
    ['Herramientas', 'Tools', 'Werkzeuge', 'Outils'],
    ['Lienzo', 'Canvas', 'Leinwand', 'Toile'],
    ['Sección', 'Section', 'Bereich', 'Section'],
    ['Profesorado', 'Teachers', 'Lehrkräfte', 'Enseignants'],
    ['Pizarra', 'Board', 'Tafel', 'Tableau'],
    ['Mesa', 'Table', 'Tisch', 'Table'],
    ['Libre', 'Free', 'Frei', 'Libre'],
    ['Alumnos', 'Students', 'Schüler', 'Élèves'],
    ['Asientos libres', 'Free seats', 'Freie Plätze', 'Places libres'],
    ['Avisos', 'Notices', 'Hinweise', 'Avis'],
    ['Sin avisos. Puedes añadirlos con la llave de arriba a la derecha → Avisos de la clase.', 'No notices. You can add them with the wrench at the top right → Class notices.', 'Keine Hinweise. Du kannst sie mit dem Schraubenschlüssel oben rechts hinzufügen → Hinweise der Klasse.', "Aucun avis. Vous pouvez en ajouter avec la clé en haut à droite → Avis de la classe."],
    ['Marcado', 'Marked', 'Markiert', 'Marqué'],
    ['Mes anterior', 'Previous month', 'Vorheriger Monat', 'Mois précédent'],
    ['Mes siguiente', 'Next month', 'Nächster Monat', 'Mois suivant'],
    ['Profesor/a', 'Teacher', 'Lehrkraft', 'Enseignant(e)'],
    ['Materia', 'Subject', 'Fach', 'Matière'],
    ['Alumno/a', 'Student', 'Schüler/in', 'Élève'],
    ['Alumno o alumna', 'Student', 'Schüler oder Schülerin', 'Élève'],
    ['Aún no hay profesorado. Pulsa Editar → Modificar Profesorado O Materia para añadirlo.', 'No teachers yet. Press Edit → Edit Teachers or Subject to add them.', 'Noch keine Lehrkräfte. Tippe auf Bearbeiten → Lehrkräfte oder Fach bearbeiten, um sie hinzuzufügen.', "Aucun enseignant pour l’instant. Appuyez sur Modifier → Modifier enseignants ou matière pour en ajouter."],
    ['1º', '1st', '1.', '1re'], ['2º', '2nd', '2.', '2e'], ['3º', '3rd', '3.', '3e'], ['4º', '4th', '4.', '4e'], ['5º', '5th', '5.', '5e'], ['6º', '6th', '6.', '6e'],
    ['Lun', 'Mon', 'Mo', 'Lun'], ['Mar', 'Tue', 'Di', 'Mar'], ['Mié', 'Wed', 'Mi', 'Mer'], ['Jue', 'Thu', 'Do', 'Jeu'], ['Vie', 'Fri', 'Fr', 'Ven'], ['Sáb', 'Sat', 'Sa', 'Sam'], ['Dom', 'Sun', 'So', 'Dim'],
    // --- encargados
    ['Tarea o trabajo', 'Task or job', 'Aufgabe oder Dienst', 'Tâche ou travail'],
    ['Sin asignar', 'Unassigned', 'Nicht zugewiesen', 'Non assigné'],
    ['sin asignar', 'unassigned', 'nicht zugewiesen', 'non assigné'],
    ['Aún no hay encargados. Pulsa Editar → Modificar Encargados para añadirlos.', 'No duties yet. Press Edit → Edit Class Duties to add them.', 'Noch keine Dienste. Tippe auf Bearbeiten → Klassendienste bearbeiten, um sie hinzuzufügen.', "Aucun responsable pour l’instant. Appuyez sur Modifier → Modifier les responsables pour en ajouter."],
    ['Hacen falta al menos 2 alumnos asignados', 'At least 2 students must be assigned', 'Es müssen mindestens 2 Schüler zugewiesen sein', 'Il faut au moins 2 élèves assignés'],
    ['Encargados rotados: cada alumno pasa a la tarea siguiente', 'Duties rotated: each student moves to the next task', 'Dienste rotiert: Jeder Schüler übernimmt die nächste Aufgabe', 'Rotation effectuée : chaque élève passe à la tâche suivante'],
    ['Encargados mezclados al azar', 'Duties shuffled randomly', 'Dienste zufällig gemischt', 'Responsables mélangés au hasard'],
    ['Cambio deshecho', 'Change undone', 'Änderung rückgängig gemacht', 'Modification annulée'],
    ['Deshacer', 'Undo', 'Rückgängig', 'Annuler'],
    ['Deshacer el último cambio de encargados', 'Undo the last change to duties', 'Letzte Änderung der Dienste rückgängig machen', 'Annuler la dernière modification des responsables'],
    ['Rotar', 'Rotate', 'Rotieren', 'Faire tourner'],
    ['Rotar los encargados: cada alumno pasa a la tarea siguiente', 'Rotate duties: each student moves to the next task', 'Dienste rotieren: Jeder Schüler übernimmt die nächste Aufgabe', 'Faire tourner : chaque élève passe à la tâche suivante'],
    ['Mezclar al azar', 'Shuffle randomly', 'Zufällig mischen', 'Mélanger au hasard'],
    ['Mezclar los encargados al azar', 'Shuffle duties randomly', 'Dienste zufällig mischen', 'Mélanger les responsables au hasard'],
    ['Mezclar los grupos al azar', 'Shuffle the groups randomly', 'Gruppen zufällig mischen', 'Mélanger les groupes au hasard'],
    // --- herramientas, copia y sorteo
    ['Temporizador, sorteo y copia', 'Timer, draw and backup', 'Timer, Auslosung und Sicherung', 'Minuteur, tirage au sort et sauvegarde'],
    ['Temporizador', 'Timer', 'Timer', 'Minuteur'],
    ['Seguir', 'Resume', 'Fortsetzen', 'Reprendre'],
    ['Pausar', 'Pause', 'Pausieren', 'Pause'],
    ['Iniciar', 'Start', 'Starten', 'Démarrer'],
    ['Reiniciar', 'Reset', 'Zurücksetzen', 'Réinitialiser'],
    ['Poner', 'Set', 'Setzen', 'Régler'],
    ['Poner minutos', 'Set minutes', 'Minuten einstellen', 'Régler les minutes'],
    ['Sorteo de alumnos', 'Student draw', 'Schülerauslosung', 'Tirage au sort des élèves'],
    ['Sortear alumno', 'Draw a student', 'Schüler auslosen', 'Tirer un élève'],
    ['Reiniciar el sorteo', 'Reset the draw', 'Auslosung zurücksetzen', 'Réinitialiser le tirage'],
    ['¿A quién le toca?', 'Whose turn is it?', 'Wer ist dran?', 'À qui le tour ?'],
    ['No hay alumnos escritos', 'No students entered', 'Keine Schüler eingetragen', 'Aucun élève saisi'],
    ['Ya han salido todos: empezamos otra vez', 'Everyone has been drawn: starting over', 'Alle waren dran: wir fangen von vorne an', 'Tout le monde est passé : on recommence'],
    ['Copia de seguridad', 'Backup', 'Datensicherung', 'Sauvegarde'],
    ['Guarda todos los datos en un archivo, por seguridad o para llevarlos a otro ordenador. Al cargar una copia se sustituyen los datos actuales.', 'Saves all data to a file, for safety or to take it to another computer. Loading a backup replaces the current data.', 'Speichert alle Daten in einer Datei, zur Sicherheit oder für einen anderen Computer. Beim Laden einer Sicherung werden die aktuellen Daten ersetzt.', "Enregistre toutes les données dans un fichier, par sécurité ou pour les emporter sur un autre ordinateur. Charger une sauvegarde remplace les données actuelles."],
    ['Guarda los datos en un archivo o carga uno que ya tengas. Al cargar se sustituyen los datos actuales.', 'Save the data to a file or load one you already have. Loading replaces the current data.', 'Speichere die Daten in einer Datei oder lade eine vorhandene. Beim Laden werden die aktuellen Daten ersetzt.', 'Enregistrez les données dans un fichier ou chargez-en un existant. Le chargement remplace les données actuelles.'],
    ['Guardar copia…', 'Save backup…', 'Sicherung speichern…', 'Enregistrer la sauvegarde…'],
    ['Guardar copia de seguridad', 'Save backup', 'Datensicherung speichern', 'Enregistrer la sauvegarde'],
    ['Cargar copia…', 'Load backup…', 'Sicherung laden…', 'Charger la sauvegarde…'],
    ['Cargar copia de seguridad', 'Load backup', 'Datensicherung laden', 'Charger la sauvegarde'],
    ['Guardar copia', 'Save backup', 'Sicherung speichern', 'Enregistrer la sauvegarde'],
    ['Cargar copia', 'Load backup', 'Sicherung laden', 'Charger la sauvegarde'],
    ['Copia guardada', 'Backup saved', 'Sicherung gespeichert', 'Sauvegarde enregistrée'],
    ['Copia cargada', 'Backup loaded', 'Sicherung geladen', 'Sauvegarde chargée'],
    ['Ese archivo no es una copia válida', 'That file is not a valid backup', 'Diese Datei ist keine gültige Sicherung', "Ce fichier n’est pas une sauvegarde valide"],
    ['Primero escribe los nombres en Asientos', 'First type the names in Seats', 'Trage zuerst die Namen unter Sitzplätze ein', "Saisissez d’abord les noms dans Places"],
    ['Se van a sustituir los grupos actuales por unos al azar. ¿Seguro?', 'The current groups will be replaced by random ones. Are you sure?', 'Die aktuellen Gruppen werden durch zufällige ersetzt. Sicher?', 'Les groupes actuels vont être remplacés par des groupes aléatoires. Êtes-vous sûr ?'],
    ['Grupos mezclados', 'Groups shuffled', 'Gruppen gemischt', 'Groupes mélangés'],
    // --- botones y diálogos generales
    ['Guardar', 'Save', 'Speichern', 'Enregistrer'],
    ['Cancelar', 'Cancel', 'Abbrechen', 'Annuler'],
    ['Cerrar', 'Close', 'Schließen', 'Fermer'],
    ['Listo', 'Done', 'Fertig', 'Terminé'],
    ['Cambiar', 'Change', 'Ändern', 'Changer'],
    ['Entrar', 'Enter', 'Weiter', 'Entrer'],
    ['Quitar', 'Remove', 'Entfernen', 'Retirer'],
    ['Menos', 'Less', 'Weniger', 'Moins'],
    ['Más', 'More', 'Mehr', 'Plus'],
    ['Contraseña', 'Password', 'Passwort', 'Mot de passe'],
    ['Acceso protegido', 'Protected access', 'Geschützter Zugriff', 'Accès protégé'],
    ['Introduce la contraseña para modificar este apartado:', 'Enter the password to edit this section:', 'Gib das Passwort ein, um diesen Bereich zu ändern:', 'Saisissez le mot de passe pour modifier cette section :'],
    ['Contraseña incorrecta, inténtalo de nuevo.', 'Wrong password, please try again.', 'Falsches Passwort, bitte erneut versuchen.', 'Mot de passe incorrect, réessayez.'],
    ['Contraseña actual', 'Current password', 'Aktuelles Passwort', 'Mot de passe actuel'],
    ['Contraseña nueva', 'New password', 'Neues Passwort', 'Nouveau mot de passe'],
    ['Repite la contraseña nueva', 'Repeat the new password', 'Neues Passwort wiederholen', 'Répétez le nouveau mot de passe'],
    ['Cambiar contraseña', 'Change password', 'Passwort ändern', 'Changer le mot de passe'],
    ['La contraseña actual no es correcta.', 'The current password is not correct.', 'Das aktuelle Passwort ist nicht korrekt.', "Le mot de passe actuel n’est pas correct."],
    ['La nueva tiene que tener al menos 4 caracteres.', 'The new one must have at least 4 characters.', 'Das neue muss mindestens 4 Zeichen haben.', 'Le nouveau doit comporter au moins 4 caractères.'],
    ['Las dos contraseñas nuevas no coinciden.', 'The two new passwords do not match.', 'Die beiden neuen Passwörter stimmen nicht überein.', 'Les deux nouveaux mots de passe ne correspondent pas.'],
    ['Contraseña cambiada', 'Password changed', 'Passwort geändert', 'Mot de passe modifié'],
    // --- bienvenida
    ['Bienvenido', 'Welcome', 'Willkommen', 'Bienvenue'],
    ['Bienvenida', 'Welcome', 'Willkommen', 'Bienvenue'],
    ['Vamos a dejarlo listo. El nombre y el logo del centro saldrán abajo en la pantalla (puedes cambiarlos cuando quieras).', "Let’s get everything ready. The school name and logo will appear at the bottom of the screen (you can change them any time).", 'Wir richten alles ein. Name und Logo der Schule erscheinen unten auf dem Bildschirm (du kannst sie jederzeit ändern).', "Préparons tout. Le nom et le logo de l’établissement apparaîtront en bas de l’écran (vous pouvez les modifier à tout moment)."],
    ['Nombre del centro (opcional)', 'School name (optional)', 'Name der Schule (optional)', "Nom de l’établissement (facultatif)"],
    ['Contraseña para poder editar', 'Password to be able to edit', 'Passwort zum Bearbeiten', 'Mot de passe pour pouvoir modifier'],
    ['Repite la contraseña', 'Repeat the password', 'Passwort wiederholen', 'Répétez le mot de passe'],
    ['Elige una contraseña: se pedirá cada vez que alguien quiera cambiar datos.', 'Choose a password: it will be asked every time someone wants to change data.', 'Wähle ein Passwort: Es wird jedes Mal verlangt, wenn jemand Daten ändern möchte.', 'Choisissez un mot de passe : il sera demandé chaque fois que quelqu’un voudra modifier des données.'],
    ['Elegir logo…', 'Choose logo…', 'Logo wählen…', 'Choisir un logo…'],
    ['Elegir el logo', 'Choose the logo', 'Logo wählen', 'Choisir le logo'],
    ['Quitar el logo', 'Remove the logo', 'Logo entfernen', 'Retirer le logo'],
    ['No se pudo leer esa imagen', 'That image could not be read', 'Dieses Bild konnte nicht gelesen werden', "Cette image n’a pas pu être lue"],
    ['Empezar', 'Start', 'Los geht’s', 'Commencer'],
    ['La contraseña tiene que tener al menos 4 caracteres.', 'The password must have at least 4 characters.', 'Das Passwort muss mindestens 4 Zeichen haben.', 'Le mot de passe doit comporter au moins 4 caractères.'],
    ['Las dos contraseñas no coinciden.', 'The two passwords do not match.', 'Die beiden Passwörter stimmen nicht überein.', 'Les deux mots de passe ne correspondent pas.'],
    ['Todo listo', 'All set', 'Alles bereit', 'Tout est prêt'],
    ['Nombre del centro', 'School name', 'Name der Schule', "Nom de l’établissement"],
    ['Nombre y logo del centro', 'School name and logo', 'Name und Logo der Schule', "Nom et logo de l’établissement"],
    ['Datos del centro guardados', 'School details saved', 'Schuldaten gespeichert', "Données de l’établissement enregistrées"],
    ['Nombre del proyecto', 'Project name', 'Projektname', 'Nom du projet'],
    ['Es el nombre de la pestaña del calendario (por ejemplo «Tutoría» o «Proyecto Viera»).', 'This is the name of the calendar tab (for example “Tutoring” or “Viera Project”).', 'Das ist der Name des Kalender-Tabs (zum Beispiel „Tutorium“ oder „Projekt Viera“).', "C’est le nom de l’onglet du calendrier (par exemple « Tutorat » ou « Projet Viera »)."],
    ['Escribe un nombre', 'Type a name', 'Gib einen Namen ein', 'Saisissez un nom'],
    ['Nombre guardado', 'Name saved', 'Name gespeichert', 'Nom enregistré'],
    // --- editores
    ['Modificar nombres', 'Edit names', 'Namen bearbeiten', 'Modifier les noms'],
    ['Nombres guardados', 'Names saved', 'Namen gespeichert', 'Noms enregistrés'],
    ['Elige cuántos alumnos se sientan en cada mesa.', 'Choose how many students sit at each table.', 'Wähle, wie viele Schüler an jedem Tisch sitzen.', "Choisissez combien d’élèves s’assoient à chaque table."],
    ['Modificar número de mesas', 'Edit number of seats per table', 'Anzahl der Plätze pro Tisch bearbeiten', 'Modifier le nombre de places par table'],
    ['Mesas actualizadas', 'Tables updated', 'Tische aktualisiert', 'Tables mises à jour'],
    ['Modificar horarios', 'Edit timetable', 'Stundenplan bearbeiten', "Modifier l’emploi du temps"],
    ['Horario guardado', 'Timetable saved', 'Stundenplan gespeichert', 'Emploi du temps enregistré'],
    ['+  Añadir profesor/a', '+  Add teacher', '+  Lehrkraft hinzufügen', '+  Ajouter un enseignant'],
    ['Modificar profesorado o materia', 'Edit teachers or subject', 'Lehrkräfte oder Fach bearbeiten', 'Modifier enseignants ou matière'],
    ['Profesorado guardado', 'Teachers saved', 'Lehrkräfte gespeichert', 'Enseignants enregistrés'],
    ['+  Añadir encargo', '+  Add duty', '+  Dienst hinzufügen', '+  Ajouter une responsabilité'],
    ['Modificar encargados', 'Edit class duties', 'Klassendienste bearbeiten', 'Modifier les responsables'],
    ['Encargados guardados', 'Duties saved', 'Dienste gespeichert', 'Responsables enregistrés'],
    ['Modificar planing del proyecto', 'Edit project planning', 'Projektplanung bearbeiten', 'Modifier la planification du projet'],
    ['Planing guardado', 'Planning saved', 'Planung gespeichert', 'Planification enregistrée'],
    ['Editar grupos', 'Edit groups', 'Gruppen bearbeiten', 'Modifier les groupes'],
    ['Grupos guardados', 'Groups saved', 'Gruppen gespeichert', 'Groupes enregistrés'],
    ['Escribe los avisos del día…', 'Write today’s notices…', 'Schreibe die Hinweise des Tages…', 'Écrivez les avis du jour…'],
    ['Avisos de la clase', 'Class notices', 'Hinweise der Klasse', 'Avis de la classe'],
    ['Avisos guardados', 'Notices saved', 'Hinweise gespeichert', 'Avis enregistrés'],
    ['Tiempos del temporizador', 'Timer times', 'Timer-Zeiten', 'Durées du minuteur'],
    ['Minutos separados por comas (hasta 6).', 'Minutes separated by commas (up to 6).', 'Minuten durch Kommas getrennt (bis zu 6).', "Minutes séparées par des virgules (jusqu’à 6)."],
    ['Escribe al menos un número de minutos', 'Type at least one number of minutes', 'Gib mindestens eine Minutenzahl ein', 'Saisissez au moins un nombre de minutes'],
    ['Tiempos guardados', 'Times saved', 'Zeiten gespeichert', 'Durées enregistrées'],
    ['Modificar Nombres', 'Edit Names', 'Namen bearbeiten', 'Modifier les noms'],
    ['Modificar Número de Mesas', 'Edit Number of Seats per Table', 'Anzahl der Plätze pro Tisch bearbeiten', 'Modifier le nombre de places par table'],
    ['Modificar Horarios', 'Edit Timetable', 'Stundenplan bearbeiten', "Modifier l’emploi du temps"],
    ['Modificar Profesorado O Materia', 'Edit Teachers or Subject', 'Lehrkräfte oder Fach bearbeiten', 'Modifier enseignants ou matière'],
    ['Modificar Encargados', 'Edit Class Duties', 'Klassendienste bearbeiten', 'Modifier les responsables'],
    ['Mezclar grupos al azar', 'Shuffle groups randomly', 'Gruppen zufällig mischen', 'Mélanger les groupes au hasard'],
    ['Rotar encargados', 'Rotate duties', 'Dienste rotieren', 'Faire tourner les responsables'],
    ['Mezclar encargados al azar', 'Shuffle duties randomly', 'Dienste zufällig mischen', 'Mélanger les responsables au hasard'],
    ['Cambiar color de la app', 'Change app color', 'App-Farbe ändern', "Changer la couleur de l’app"],
    ['Aspecto: cristal y barra del lienzo', 'Appearance: glass and canvas toolbar', 'Aussehen: Glas und Leinwand-Leiste', 'Apparence : verre et barre de la toile'],
    ['Color del puntero', 'Pointer color', 'Zeigerfarbe', 'Couleur du pointeur'],
    ['Cursor y color', 'Cursor and color', 'Cursor und Farbe', 'Curseur et couleur'],
    ['Color cambiado', 'Color changed', 'Farbe geändert', 'Couleur modifiée'],
    ['Cursor', 'Cursor', 'Cursor', 'Curseur'],
    ['Cursor normal de Windows', 'Normal Windows cursor', 'Normaler Windows-Cursor', 'Curseur Windows normal'],
    ['Elige el color de la flecha: se cambia al momento. La «W» deja el cursor normal de Windows.', 'Choose the arrow color: it changes instantly. The “W” keeps the normal Windows cursor.', 'Wähle die Pfeilfarbe: Sie ändert sich sofort. Das „W“ belässt den normalen Windows-Cursor.', 'Choisissez la couleur de la flèche : elle change immédiatement. Le « W » conserve le curseur Windows normal.'],
    ['Efecto cristal', 'Glass effect', 'Glaseffekt', 'Effet verre'],
    ['Intensidad del desenfoque y de los brillos del «liquid glass». «Suave» va mejor en ordenadores lentos.', 'Strength of the blur and highlights of the “liquid glass”. “Soft” works better on slow computers.', 'Stärke von Unschärfe und Glanz des „Liquid Glass“. „Sanft“ läuft auf langsamen Computern besser.', "Intensité du flou et des reflets du « liquid glass ». « Doux » convient mieux aux ordinateurs lents."],
    ['Suave', 'Soft', 'Sanft', 'Doux'],
    ['Normal', 'Normal', 'Normal', 'Normal'],
    ['Intenso', 'Strong', 'Stark', 'Intense'],
    ['Barra del lienzo', 'Canvas toolbar', 'Leinwand-Leiste', 'Barre de la toile'],
    ['Dónde se colocan las herramientas del lienzo.', 'Where the canvas tools are placed.', 'Wo die Leinwand-Werkzeuge platziert werden.', 'Où se placent les outils de la toile.'],
    ['Abajo', 'Bottom', 'Unten', 'Bas'],
    ['Arriba', 'Top', 'Oben', 'Haut'],
    ['Aspecto', 'Appearance', 'Aussehen', 'Apparence'],
    ['Modo ligero activado: menos efectos, más rápido', 'Light mode on: fewer effects, faster', 'Leichtmodus an: weniger Effekte, schneller', 'Mode léger activé : moins d’effets, plus rapide'],
    ['Modo ligero desactivado', 'Light mode off', 'Leichtmodus aus', 'Mode léger désactivé'],
    // --- búsqueda y puntero
    ['Alumno, materia, profesor o sección…', 'Student, subject, teacher or section…', 'Schüler, Fach, Lehrkraft oder Bereich…', 'Élève, matière, enseignant ou section…'],
    ['No hay resultados.', 'No results.', 'Keine Ergebnisse.', 'Aucun résultat.'],
    ['Puntero apagado', 'Pointer off', 'Zeiger aus', 'Pointeur désactivé'],
    ['Puntero láser', 'Laser pointer', 'Laserpointer', 'Pointeur laser'],
    ['pulsa P para cambiar', 'press P to change', 'zum Wechseln P drücken', 'appuyez sur P pour changer'],
    ['Foco', 'Spotlight', 'Spot', 'Projecteur'],
    ['la rueda del ratón cambia el tamaño', 'the mouse wheel changes the size', 'das Mausrad ändert die Größe', 'la molette de la souris change la taille'],
    ['Color del puntero cambiado', 'Pointer color changed', 'Zeigerfarbe geändert', 'Couleur du pointeur modifiée'],
    ['Blanco', 'White', 'Weiß', 'Blanc'], ['Negro', 'Black', 'Schwarz', 'Noir'], ['Turquesa', 'Turquoise', 'Türkis', 'Turquoise'], ['Azul', 'Blue', 'Blau', 'Bleu'],
    ['Verde', 'Green', 'Grün', 'Vert'], ['Amarillo', 'Yellow', 'Gelb', 'Jaune'], ['Rosa', 'Pink', 'Rosa', 'Rose'], ['Rojo', 'Red', 'Rot', 'Rouge'], ['Violeta', 'Purple', 'Violett', 'Violet'],
    // --- asistente de chat y voz
    ['Pega aquí tu clave de API', 'Paste your API key here', 'Füge hier deinen API-Schlüssel ein', 'Collez ici votre clé API'],
    ['Clave de Gemini', 'Gemini key', 'Gemini-Schlüssel', 'Clé Gemini'],
    ['La clave se guarda solo en este ordenador. Puedes conseguir una gratis en aistudio.google.com/apikey.', 'The key is stored only on this computer. You can get a free one at aistudio.google.com/apikey.', 'Der Schlüssel wird nur auf diesem Computer gespeichert. Einen kostenlosen bekommst du unter aistudio.google.com/apikey.', 'La clé est enregistrée uniquement sur cet ordinateur. Vous pouvez en obtenir une gratuite sur aistudio.google.com/apikey.'],
    ['Clave guardada', 'Key saved', 'Schlüssel gespeichert', 'Clé enregistrée'],
    ['Clave borrada', 'Key deleted', 'Schlüssel gelöscht', 'Clé supprimée'],
    ['Voz para leer en voz alta', 'Voice for reading aloud', 'Stimme zum Vorlesen', 'Voix pour la lecture à voix haute'],
    ['Voz del sistema', 'System voice', 'Systemstimme', 'Voix du système'],
    ['Voz de Gemini', 'Gemini voice', 'Gemini-Stimme', 'Voix Gemini'],
    ['La voz de Gemini necesita una clave: escribe «clave» en el chat.', 'The Gemini voice needs a key: type “clave” in the chat.', 'Die Gemini-Stimme braucht einen Schlüssel: Schreibe „clave“ in den Chat.', 'La voix Gemini nécessite une clé : écrivez « clave » dans le chat.'],
    // --- asistencia, dado y moneda
    ['Asistencia', 'Attendance', 'Anwesenheit', 'Présence'],
    ['Presente', 'Present', 'Anwesend', 'Présent'],
    ['Falta', 'Absent', 'Fehlt', 'Absent(e)'],
    ['Faltas este mes', 'Absences this month', 'Fehltage in diesem Monat', 'Absences ce mois-ci'],
    ['Ausentes hoy', 'Absent today', 'Heute abwesend', "Absents aujourd’hui"],
    ['Día anterior', 'Previous day', 'Vorheriger Tag', 'Jour précédent'],
    ['Día siguiente', 'Next day', 'Nächster Tag', 'Jour suivant'],
    ['Ir a hoy', 'Go to today', 'Zu heute springen', "Aller à aujourd’hui"],
    ['Todos presentes', 'Everyone present', 'Alle anwesend', 'Tous présents'],
    ['Dado y moneda', 'Dice and coin', 'Würfel und Münze', 'Dé et pièce'],
    ['Tirar dado', 'Roll the die', 'Würfeln', 'Lancer le dé'],
    ['Cara o cruz', 'Heads or tails', 'Kopf oder Zahl', 'Pile ou face'],
    ['Cara', 'Heads', 'Kopf', 'Pile'],
    ['Cruz', 'Tails', 'Zahl', 'Face'],
    // --- lienzo
    ['Escribe y dibuja', 'Write and draw', 'Schreiben und zeichnen', 'Écrivez et dessinez'],
    ['Lienzo para dibujar y escribir', 'Canvas for drawing and writing', 'Leinwand zum Zeichnen und Schreiben', 'Toile pour dessiner et écrire'],
    ['Herramientas del lienzo', 'Canvas tools', 'Leinwand-Werkzeuge', 'Outils de la toile'],
    ['Seleccionar (mover, cambiar de tamaño o borrar)', 'Select (move, resize or delete)', 'Auswählen (verschieben, Größe ändern oder löschen)', 'Sélectionner (déplacer, redimensionner ou supprimer)'],
    ['Lápiz', 'Pencil', 'Stift', 'Crayon'],
    ['Subrayador', 'Highlighter', 'Textmarker', 'Surligneur'],
    ['Goma', 'Eraser', 'Radierer', 'Gomme'],
    ['Texto', 'Text', 'Text', 'Texte'],
    ['Línea', 'Line', 'Linie', 'Ligne'],
    ['Flecha', 'Arrow', 'Pfeil', 'Flèche'],
    ['Rectángulo', 'Rectangle', 'Rechteck', 'Rectangle'],
    ['Elipse', 'Ellipse', 'Ellipse', 'Ellipse'],
    ['Lápiz · púlsalo otra vez para elegir color', 'Pencil · press again to choose a color', 'Stift · erneut drücken, um die Farbe zu wählen', 'Crayon · appuyez à nouveau pour choisir la couleur'],
    ['Subrayador · púlsalo otra vez para elegir color', 'Highlighter · press again to choose a color', 'Textmarker · erneut drücken, um die Farbe zu wählen', 'Surligneur · appuyez à nouveau pour choisir la couleur'],
    ['púlsalo otra vez para elegir color', 'press again to choose a color', 'erneut drücken, um die Farbe zu wählen', 'appuyez à nouveau pour choisir la couleur'],
    ['Grosor', 'Thickness', 'Dicke', 'Épaisseur'],
    ['Tamaño', 'Size', 'Größe', 'Taille'],
    ['Otro color', 'Another color', 'Andere Farbe', 'Autre couleur'],
    ['Otro color de fondo', 'Another background color', 'Andere Hintergrundfarbe', "Autre couleur d’arrière-plan"],
    ['Otro color de tinta', 'Another ink color', 'Andere Stiftfarbe', "Autre couleur d’encre"],
    ['Color del lápiz', 'Pencil color', 'Stiftfarbe', 'Couleur du crayon'],
    ['Color del subrayador', 'Highlighter color', 'Textmarkerfarbe', 'Couleur du surligneur'],
    ['Elegir color', 'Choose color', 'Farbe wählen', 'Choisir la couleur'],
    ['Fondo', 'Background', 'Hintergrund', 'Fond'],
    ['Fondo liso', 'Plain background', 'Einfarbiger Hintergrund', 'Fond uni'],
    ['Cuadrícula', 'Grid', 'Raster', 'Quadrillage'],
    ['Rayas', 'Lines', 'Linien', 'Lignes'],
    ['Trama', 'Pattern', 'Muster', 'Motif'],
    ['pulsa para cambiar', 'press to change', 'zum Wechseln drücken', 'appuyez pour changer'],
    ['Crema', 'Cream', 'Creme', 'Crème'], ['Gris', 'Gray', 'Grau', 'Gris'], ['Pizarra verde', 'Green chalkboard', 'Grüne Tafel', 'Tableau vert'], ['Azul noche', 'Night blue', 'Nachtblau', 'Bleu nuit'],
    ['Deshacer (Ctrl+Z)', 'Undo (Ctrl+Z)', 'Rückgängig (Strg+Z)', 'Annuler (Ctrl+Z)'],
    ['Rehacer (Ctrl+Y)', 'Redo (Ctrl+Y)', 'Wiederholen (Strg+Y)', 'Rétablir (Ctrl+Y)'],
    ['Historial', 'History', 'Verlauf', 'Historique'],
    ['Acciones', 'Actions', 'Aktionen', 'Actions'],
    ['Borrar todo', 'Clear all', 'Alles löschen', 'Tout effacer'],
    ['Guardar como imagen', 'Save as image', 'Als Bild speichern', 'Enregistrer en image'],
    ['Ampliar el lienzo', 'Expand the canvas', 'Leinwand vergrößern', 'Agrandir la toile'],
    ['Ampliar el lienzo a toda la pantalla', 'Expand the canvas to full screen', 'Leinwand auf Vollbild vergrößern', 'Agrandir la toile en plein écran'],
    ['Salir del modo ampliado (Esc)', 'Exit expanded mode (Esc)', 'Vergrößerten Modus verlassen (Esc)', 'Quitter le mode agrandi (Échap)'],
    ['Escribe el texto', 'Type the text', 'Text eingeben', 'Saisissez le texte'],
    ['El lienzo ya está vacío', 'The canvas is already empty', 'Die Leinwand ist bereits leer', 'La toile est déjà vide'],
    ['Lienzo borrado · Ctrl+Z para recuperarlo', 'Canvas cleared · Ctrl+Z to recover it', 'Leinwand gelöscht · Strg+Z zum Wiederherstellen', 'Toile effacée · Ctrl+Z pour la récupérer'],
    ['No se pudo crear la imagen', 'The image could not be created', 'Das Bild konnte nicht erstellt werden', "L’image n’a pas pu être créée"],
    ['Imagen del lienzo guardada', 'Canvas image saved', 'Leinwandbild gespeichert', 'Image de la toile enregistrée'],
    ['El dibujo es muy grande para guardarse al cerrar la app. Guárdalo como imagen.', 'The drawing is too large to be kept when closing the app. Save it as an image.', 'Die Zeichnung ist zu groß, um beim Schließen der App gespeichert zu werden. Speichere sie als Bild.', "Le dessin est trop grand pour être conservé à la fermeture de l’app. Enregistrez-le en image."]
  ];

  const mapa = { en: new Map(), de: new Map(), fr: new Map() };
  for (const f of DICC) for (const c of ['en', 'de', 'fr']) mapa[c].set(f[0], f[IDX[c]]);

  // Días y meses (se traducen aunque vayan dentro de «Jueves 17» o «Diciembre 2026»)
  const DM = [
    ['lunes', 'Monday', 'Montag', 'lundi'], ['martes', 'Tuesday', 'Dienstag', 'mardi'], ['miércoles', 'Wednesday', 'Mittwoch', 'mercredi'], ['jueves', 'Thursday', 'Donnerstag', 'jeudi'],
    ['viernes', 'Friday', 'Freitag', 'vendredi'], ['sábado', 'Saturday', 'Samstag', 'samedi'], ['domingo', 'Sunday', 'Sonntag', 'dimanche'],
    ['enero', 'January', 'Januar', 'janvier'], ['febrero', 'February', 'Februar', 'février'], ['marzo', 'March', 'März', 'mars'], ['abril', 'April', 'April', 'avril'],
    ['mayo', 'May', 'Mai', 'mai'], ['junio', 'June', 'Juni', 'juin'], ['julio', 'July', 'Juli', 'juillet'], ['agosto', 'August', 'August', 'août'],
    ['septiembre', 'September', 'September', 'septembre'], ['octubre', 'October', 'Oktober', 'octobre'], ['noviembre', 'November', 'November', 'novembre'], ['diciembre', 'December', 'Dezember', 'décembre']
  ];
  const DMMAP = new Map(DM.map((f) => [f[0], f]));
  const DMW = DM.map((f) => f[0]).join('|');
  const DM_RE = new RegExp('\\b(?:' + DMW + ')\\b', 'gi');
  const DM_SOLO = new RegExp('^(?:\\b(?:' + DMW + ')\\b|\\d+|[\\s,.\\-/])+$', 'i');
  function dm(w, c) {
    const f = DMMAP.get(w.toLowerCase());
    if (!f) return w;
    let t = f[IDX[c]];
    if (c === 'fr' && w[0] === w[0].toUpperCase()) t = t[0].toUpperCase() + t.slice(1);
    return t;
  }

  // Frases con números u otras palabras variables: [expresión, {en, de, fr}]
  const PATRONES = [
    [/^Hoy es (.+): no hay clase\.$/, { en: 'Today is $1: no class.', de: 'Heute ist $1: kein Unterricht.', fr: "Aujourd’hui, c’est $1 : pas de cours." }],
    [/^Hoy es (\S+), (\d+) de (\S+)$/, { en: 'Today is $1, $3 $2', de: 'Heute ist $1, der $2. $3', fr: "Aujourd’hui : $1 $2 $3" }],
    [/^(\d+) alumnos en grupos$/, { en: '$1 students in groups', de: '$1 Schüler in Gruppen', fr: '$1 élèves en groupes' }],
    [/^(\d+) presentes$/, { en: '$1 present', de: '$1 anwesend', fr: '$1 présents' }],
    [/^(\d+) ausentes$/, { en: '$1 absent', de: '$1 abwesend', fr: '$1 absents' }],
    [/^(\d+) alumnos$/, { en: '$1 students', de: '$1 Schüler', fr: '$1 élèves' }],
    [/^(\d+) asientos libres$/, { en: '$1 free seats', de: '$1 freie Plätze', fr: '$1 places libres' }],
    [/^(\d+) profesores?$/, { en: '$1 teachers', de: '$1 Lehrkräfte', fr: '$1 enseignants' }],
    [/^1 encargo$/, { en: '1 duty', de: '1 Dienst', fr: '1 responsabilité' }],
    [/^(\d+) encargos$/, { en: '$1 duties', de: '$1 Dienste', fr: '$1 responsabilités' }],
    [/^Fila (.+)$/, { en: 'Row $1', de: 'Reihe $1', fr: 'Rangée $1' }],
    [/^Mesa ([A-C]\d), asiento (\d+)$/, { en: 'Table $1, seat $2', de: 'Tisch $1, Platz $2', fr: 'Table $1, place $2' }],
    [/^Mesa (.+)$/, { en: 'Table $1', de: 'Tisch $1', fr: 'Table $1' }],
    [/^Grupo (\d+)$/, { en: 'Group $1', de: 'Gruppe $1', fr: 'Groupe $1' }],
    [/^en 1 día$/, { en: 'in 1 day', de: 'in 1 Tag', fr: 'dans 1 jour' }],
    [/^en (\d+) días$/, { en: 'in $1 days', de: 'in $1 Tagen', fr: 'dans $1 jours' }],
    [/^(\d+) ya han salido$/, { en: '$1 already drawn', de: '$1 bereits gezogen', fr: '$1 déjà tirés' }],
    [/^Alumno (\d+)$/, { en: 'Student $1', de: 'Schüler $1', fr: 'Élève $1' }],
    [/^Grupos mezclados\. No caben (\d+) alumnos$/, { en: 'Groups shuffled. $1 students did not fit', de: 'Gruppen gemischt. $1 Schüler haben keinen Platz', fr: "Groupes mélangés. $1 élèves n’ont pas de place" }],
    [/^Color (#[0-9a-fA-F]{6})$/, { en: 'Color $1', de: 'Farbe $1', fr: 'Couleur $1' }],
    [/^Fondo (.+)$/, { en: 'Background $1', de: 'Hintergrund $1', fr: 'Fond $1' }],
    [/^Voz: (.+)$/, { en: 'Voice: $1', de: 'Stimme: $1', fr: 'Voix : $1' }],
    [/^Pulsa un día para poner o quitar «(.*)»(.*)$/, { en: 'Click a day to add or remove “$1”$2', de: 'Tippe auf einen Tag, um „$1“ zu setzen oder zu entfernen$2', fr: 'Cliquez sur un jour pour ajouter ou retirer « $1 »$2' }]
  ];

  const tr1 = (x, c) => nucleo(x, c);
  function nucleo(s, c) {
    const m = mapa[c].get(s);
    if (m !== undefined) return m;
    if (s.startsWith('· ')) return '· ' + nucleo(s.slice(2), c);
    for (const [re, tpl] of PATRONES) {
      const r = re.exec(s);
      if (r) return tpl[c].replace(/\$(\d)/g, (_, i) => tr1(r[i] || '', c));
    }
    if (s.includes(' · ')) {
      const partes = s.split(' · '), t = partes.map((p) => nucleo(p, c));
      if (t.some((x, i) => x !== partes[i])) return t.join(' · ');
    }
    if (DM_SOLO.test(s)) return s.replace(DM_RE, (w) => dm(w, c));
    return s;
  }
  const cache = { en: new Map(), de: new Map(), fr: new Map() };
  function T(texto) {
    if (cod === 'es' || typeof texto !== 'string' || !/[A-Za-zÁ-úÑñ¿¡]/.test(texto)) return texto;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(texto);
    if (!m[2]) return texto;
    let r = cache[cod].get(m[2]);
    if (r === undefined) {
      r = nucleo(m[2], cod);
      if (cache[cod].size > 3000) cache[cod].clear();
      cache[cod].set(m[2], r);
    }
    return m[1] + r + m[3];
  }

  /* ---------- Aplicar al DOM (recordando el texto original en español) ---------- */
  const orig = new WeakMap(), puesto = new WeakMap(), attrRec = new WeakMap();
  function aplicarNodo(n) {
    const v = n.nodeValue;
    const o = puesto.has(n) && puesto.get(n) === v ? orig.get(n) : v;
    const t = cod === 'es' ? o : T(o);
    if (t !== o) { orig.set(n, o); puesto.set(n, t); } else { orig.delete(n); puesto.delete(n); }
    if (t !== v) n.nodeValue = t;
  }
  function aplicarAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute(a);
      let rec = attrRec.get(el);
      const e = rec && rec.get(a);
      const o = e && e.p === v ? e.o : v;
      const t = cod === 'es' ? o : T(o);
      if (t !== o) { if (!rec) { rec = new Map(); attrRec.set(el, rec); } rec.set(a, { o, p: t }); } else if (rec) rec.delete(a);
      if (t !== v) el.setAttribute(a, t);
    }
  }
  function recorrer(nodo) {
    if (nodo.nodeType === 3) { aplicarNodo(nodo); return; }
    if (nodo.nodeType !== 1 || nodo.nodeName === 'SCRIPT' || nodo.nodeName === 'STYLE') return;
    aplicarAttrs(nodo);
    if (nodo.nodeName === 'TEXTAREA') return;
    nodo.childNodes.forEach(recorrer);
  }
  const obs = new MutationObserver((lista) => {
    if (cod === 'es') return;
    for (const m of lista) {
      if (m.type === 'childList') m.addedNodes.forEach(recorrer);
      else if (m.type === 'characterData') aplicarNodo(m.target);
      else if (m.type === 'attributes') aplicarAttrs(m.target);
    }
  });
  const tituloOrig = document.title;
  function poner(c) {
    cod = mapa[c] ? c : 'es';
    document.documentElement.lang = cod;
    recorrer(document.body);
    document.title = cod === 'es' ? tituloOrig : T(tituloOrig);
    if (typeof Gemini !== 'undefined' && Gemini.setIdioma) Gemini.setIdioma(NOMBRE_IA[cod]);
  }
  let iniciado = false;
  function iniciar(c) {
    if (!iniciado) {
      iniciado = true;
      obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      const _confirm = window.confirm.bind(window);
      window.confirm = (m) => _confirm(T(m));
    }
    poner(c);
  }

  return { LISTA, iniciar, poner, T, voz: () => VOZ[cod], actual: () => cod };
})();
