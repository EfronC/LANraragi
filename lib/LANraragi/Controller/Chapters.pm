package LANraragi::Controller::Chapters;
use Mojo::Base 'Mojolicious::Controller';

use Redis;
use Encode;

use LANraragi::Utils::Generic qw(generate_themes_header);

# This action will render a template
sub index {

    my $self = shift;

    if ( $self->req->param('id') ) {

        my $id = $self->req->param('id');
        my $char = chop $id;
        if ( $char ne "/" ) {
            $id .= $char;
        }

        # Allow adding to static categories
        my @categories     = LANraragi::Model::Category->get_static_category_list;
        my @arc_categories = LANraragi::Model::Category::get_categories_containing_archive( $self->req->param('id') );

        unless ( $id =~ /^TANK_/ ) {
            $self->redirect_to('index');
        }

        $self->render(
            template        => "chapters",
            id              => $id,
            is_tank         => 1,
            arc_categories  => \@arc_categories,
            categories      => \@categories,
            title           => $self->LRR_CONF->get_htmltitle,
            csshead         => generate_themes_header($self),
            version         => $self->LRR_VERSION,
            userlogged      => $self->LRR_CONF->enable_pass == 0 || $self->session('is_logged')
        );

    } else {

        # No parameters back the fuck off
        $self->redirect_to('index');
    }
}

1;