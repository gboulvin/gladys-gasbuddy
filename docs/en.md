# GasBuddy

Fuel prices by station in the United States and Canada via GasBuddy

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **GasBuddy** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The integration reads the public GasBuddy website (cloud, no account, no API key). It works for stations in the **United States** and **Canada** only.

- **Station ids**: the GasBuddy ids of the stations to follow, separated by commas (10 at most). To find an id, enter a ZIP / postal code or a city in the **Find stations** action: the ids are listed under the button. An id is also the number at the end of a station page URL on gasbuddy.com.
- **Refresh interval**: how often prices are read, in seconds (15 minutes minimum).

The **Refresh prices now** button reads all the stations immediately.

## Usage

Open the **Discovery** tab and add the stations: each one becomes a device with four read-only price features (regular, midgrade, premium, diesel). A fuel the station does not sell stays empty. Prices are in dollars (USD or CAD), per US gallon in the United States and per litre in Canada, and their history is kept.

## Scenes and dashboards

- **Trigger** _Fuel price changed_: fired when a price differs from the previous read. Filter by station and fuel; the scene gets the station name, the fuel, the new and the previous price.
- **Action** _Refresh fuel prices_: reads all the stations now (returns the number updated).
- **Action** _Find the cheapest station_: for a fuel, returns whether a station was found, its name and its price.
- **Widget** _Fuel prices_: the followed stations for one fuel (choose it in the widget settings), cheapest first, with a refresh button.

The refresh action and the widget button do not fire the _Fuel price changed_ trigger: only the regular reading does.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-gasbuddy/issues). GasBuddy has no public API: if the website changes, the readings can stop until the integration is updated.
