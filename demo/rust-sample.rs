// Muestra sintetica Rust para atributos, lifetimes, primitivos y macros.
macro_rules! register_token {
    ($name:expr, $ratio:expr) => {
        ($name, $ratio)
    };
}

#[derive(Debug, Clone, Copy)]
pub struct ContrastEntry<'a> {
    pub name: &'a str,
    pub luminance_rank: u32,
    pub sample_count: usize,
    pub passes_aa: bool,
}

impl<'a> ContrastEntry<'a> {
    pub fn summarize(&self, min_rank: u32) -> &'a str {
        if self.passes_aa && self.luminance_rank >= min_rank {
            self.name
        } else {
            "review"
        }
    }
}

pub fn print_sample() {
    let entry = register_token!("foreground", 16.84_f64);
    println!("Token {} con contraste {}", entry.0, entry.1);
}
