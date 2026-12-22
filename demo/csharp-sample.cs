// Muestra sintetica C# para directivas, primitivos, propiedades, enums y eventos.
#nullable enable
#region Paleta

using System;

namespace ZedCarbon.Metrics
{
    public enum ContrastLevel { Fail, AA, AAA }

    public interface IContrastEvaluator
    {
        bool IsAccessible(double ratio);
    }

    [Obsolete("Usar EvaluateStrict en nuevas auditorias.")]
    public sealed class PaletteAuditor : IContrastEvaluator
    {
        private readonly double _threshold;
        public event EventHandler<ContrastLevel>? Evaluated;
        public string Name { get; init; } = "Zed Carbon";
        public int SampleCount { get; set; }

        public PaletteAuditor(double threshold) => _threshold = threshold;

        public bool IsAccessible(double ratio)
        {
            var level = ratio >= _threshold ? ContrastLevel.AA : ContrastLevel.Fail;
            Evaluated?.Invoke(this, level);
            return level != ContrastLevel.Fail;
        }
    }
}

#endregion
