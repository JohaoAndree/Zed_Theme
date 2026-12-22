// Muestra sintetica Kotlin (requiere extension de gramatica externa en VS Code).
package zed.carbon.metrics

@Deprecated("Usar evaluatePalette en nuevas verificaciones.")
data class TokenMetric(
    val name: String,
    val contrastRatio: Double,
    val note: String? = null,
)

fun classifyMetric(metric: TokenMetric): String {
    var category = "review"
    category = when {
        metric.contrastRatio >= 7.0 -> "AAA"
        metric.contrastRatio >= 4.5 -> "AA"
        else -> "FAIL"
    }
    return metric.note ?: category
}
