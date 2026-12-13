package com.mornfire.ymondf.content.tape;

import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.mornfire.ymondf.content.JsonSource;
import com.mornfire.ymondf.content.LoadReport;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class TapeCatalog {

    public record TapeLine(String id, String volume, String speaker, String text, String voice,
                           String fragment, float seconds) {
    }

    public record TapeVolume(String id, String title, List<TapeLine> lines) {
    }

    private final List<TapeVolume> volumes;
    private final Map<String, TapeLine> byId = new LinkedHashMap<>();

    private TapeCatalog(List<TapeVolume> volumes) {
        this.volumes = List.copyOf(volumes);
        for (TapeVolume volume : this.volumes) {
            for (TapeLine line : volume.lines()) {
                byId.put(line.id(), line);
            }
        }
    }

    public static TapeCatalog load(JsonSource source, String directory, LoadReport report) {
        List<TapeVolume> loaded = new ArrayList<>();
        for (Map.Entry<String, String> file : source.read(directory).entrySet()) {
            try {
                JsonObject root = JsonParser.parseString(file.getValue()).getAsJsonObject();
                if (!root.has("volumes")) {
                    report.warn("tape catalog has no volumes: " + file.getKey());
                    continue;
                }
                for (var element : root.getAsJsonArray("volumes")) {
                    JsonObject volume = element.getAsJsonObject();
                    String id = string(volume, "id");
                    if (id.isBlank()) {
                        report.error("tape volume without id in " + file.getKey());
                        continue;
                    }
                    List<TapeLine> lines = new ArrayList<>();
                    if (volume.has("lines")) {
                        for (var lineElement : volume.getAsJsonArray("lines")) {
                            JsonObject line = lineElement.getAsJsonObject();
                            String lineId = string(line, "id");
                            if (lineId.isBlank()) {
                                report.error("tape line without id in " + id);
                                continue;
                            }
                            float seconds = line.has("seconds") ? line.get("seconds").getAsFloat() : 0.0F;
                            lines.add(new TapeLine(lineId, id, string(line, "speaker"),
                                    string(line, "text"), string(line, "voice"),
                                    string(line, "fragment"), seconds));
                        }
                    }
                    loaded.add(new TapeVolume(id, string(volume, "title"), lines));
                }
            } catch (Exception error) {
                report.error("tape catalog parse failed (" + file.getKey() + "): "
                        + error.getMessage());
            }
        }
        return new TapeCatalog(loaded);
    }

    private static String string(JsonObject object, String field) {
        return object.has(field) && !object.get(field).isJsonNull()
                ? object.get(field).getAsString() : "";
    }

    public List<TapeVolume> volumes() {
        return volumes;
    }

    public int lineCount() {
        return byId.size();
    }

    public TapeLine find(String lineId) {
        return byId.get(lineId);
    }

    public TapeLine findFragmentLine(int fragment) {
        for (TapeLine line : byId.values()) {
            if (!line.fragment().isBlank() && line.fragment().equals(Integer.toString(fragment))) {
                return line;
            }
        }
        return null;
    }
}
