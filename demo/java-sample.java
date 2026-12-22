// Muestra sintetica Java para anotaciones, primitivos, genericos y arreglos.
package zed.carbon.metrics;

import java.util.List;

public final class ContrastSummary {
  private final String paletteName;
  private final int totalTokens;

  public ContrastSummary(String paletteName, int totalTokens) {
    this.paletteName = paletteName;
    this.totalTokens = totalTokens;
  }

  @Deprecated
  public boolean isLegacyFormat() {
    return false;
  }

  @Override
  public String toString() {
    return paletteName + ":" + totalTokens;
  }

  public int countAccessible(List<String> labels, String[] excluded) {
    return labels.size() - excluded.length;
  }
}
