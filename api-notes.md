## Metropolitan Museum of Art

Docs: https://metmuseum.github.io

No API key is needed.

### Search

URL: https://collectionapi.metmuseum.org/public/collection/v1.1/search?departmentId=4&q=sword

It returns a total number and a list of object IDs. It does not return the object details.

Arms and Armor has department ID 4.

### Object

URL: https://collectionapi.metmuseum.org/public/collection/v1/objects/34806

Fields I will use:

- objectID: the ID of the object
- primaryImage: the image
- department: to check it is Arms and Armor
- title and objectName: the name
- culture: for the details page

## Rijksmuseum

Docs: https://data.rijksmuseum.nl/docs/search

No API key is needed.

### Search

URL: https://data.rijksmuseum.nl/search/collection?type=sword

It returns a total number (151) and a list of object links. The first page has 100 links.

There is no department filter, so I will search by type or material.

### Object

Resolver docs: https://data.rijksmuseum.nl/docs/http/

URL: https://id.rijksmuseum.nl/200113995?_profile=la-framed

It returns the data in JSON. The useful fields are:

- Object number (identified_by)
- Name (identified_by, English)
- Date (produced_by, timespan)
- Material (made_of)
- Image (subject_of)
- Maker (produced_by)

## Comparison

| My field | Met             | Rijksmuseum                          |
| -------- | --------------- | ------------------------------------ |
| id       | objectID        | number at the end of the URL         |
| name     | title           | English name                         |
| museum   | "Met Museum"    | "Rijksmuseum"                        |
| image    | primaryImage    | IIIF access point                    |
| year     | objectBeginDate | first 4 digits of begin_of_the_begin |
| material | medium          | English materials in made_of         |
